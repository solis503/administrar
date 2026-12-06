import { NextResponse } from 'next/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createServerSupabase } from '@/lib/supabase-server'
import { isSameOrigin } from '@/lib/same-origin'

export async function POST(req: Request) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: 'Solicitud no permitida' }, { status: 403 })
    }

    const { submission_id, action } = await req.json()

    if (!submission_id || typeof submission_id !== 'string' || !['approve', 'reject'].includes(action)) {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'No autenticado' }, { status: 401 })

    const { data: profile } = await supabase
      .from('profiles').select('is_platform_admin').eq('user_id', user.id).eq('is_platform_admin', true).maybeSingle()

    if (!profile) return NextResponse.json({ error: 'No autorizado' }, { status: 403 })

    const admin = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    // Reclamo atómico: solo una petición puede pasar el comprobante de "pending"
    // a su nuevo estado. Si dos admins (o dos clics) llegan a la vez, la segunda
    // no encuentra nada y se rechaza, así no se extiende la suscripción dos veces.
    const newStatus = action === 'approve' ? 'approved' : 'rejected'
    const { data: claimed, error: claimError } = await admin
      .from('payment_submissions')
      .update({ status: newStatus, reviewed_at: new Date().toISOString(), reviewed_by: user.id })
      .eq('id', submission_id)
      .eq('status', 'pending')
      .select('id, business_id, plan')
      .maybeSingle()

    if (claimError) {
      console.error('subscriptions/review claim:', claimError)
      return NextResponse.json({ error: 'Error inesperado' }, { status: 500 })
    }
    if (!claimed) {
      return NextResponse.json({ error: 'Este comprobante no existe o ya fue revisado' }, { status: 400 })
    }

    if (action === 'reject') {
      return NextResponse.json({ ok: true })
    }

    // Aprobar: extender el período desde hoy (o desde el vencimiento actual si todavía no vence)
    const { data: currentSub } = await admin
      .from('subscriptions').select('current_period_end').eq('business_id', claimed.business_id).single()

    const now = new Date()
    const base = currentSub?.current_period_end && new Date(currentSub.current_period_end) > now
      ? new Date(currentSub.current_period_end)
      : now

    const days = claimed.plan === 'annual' ? 365 : 30
    const newPeriodEnd = new Date(base.getTime() + days * 86400000)

    const { error: subUpdateError } = await admin.from('subscriptions').update({
      plan: claimed.plan,
      current_period_end: newPeriodEnd.toISOString(),
      updated_at: new Date().toISOString(),
    }).eq('business_id', claimed.business_id)

    if (subUpdateError) {
      // Si no se pudo extender la suscripción, el comprobante vuelve a pendiente
      // para poder reintentar sin perder el registro.
      await admin.from('payment_submissions')
        .update({ status: 'pending', reviewed_at: null, reviewed_by: null })
        .eq('id', submission_id)
      console.error('subscriptions/review update:', subUpdateError)
      return NextResponse.json({ error: 'No se pudo actualizar la suscripción' }, { status: 500 })
    }

    return NextResponse.json({ ok: true })
  } catch (err: any) {
    console.error('subscriptions/review:', err)
    return NextResponse.json({ error: 'Error inesperado' }, { status: 500 })
  }
}
