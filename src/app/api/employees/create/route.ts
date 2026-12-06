import { NextResponse } from 'next/server'
import { createClient as createServiceClient } from '@supabase/supabase-js'
import { createServerSupabase } from '@/lib/supabase-server'
import { isSameOrigin } from '@/lib/same-origin'

export async function POST(req: Request) {
  try {
    if (!isSameOrigin(req)) {
      return NextResponse.json({ error: 'Solicitud no permitida' }, { status: 403 })
    }

    const { email, password, full_name, role, branch_id, permissions } = await req.json()

    if (!email || !password || !full_name) {
      return NextResponse.json({ error: 'Faltan datos obligatorios' }, { status: 400 })
    }
    if (typeof password !== 'string' || typeof full_name !== 'string' || typeof branch_id !== 'string') {
      return NextResponse.json({ error: 'Datos inválidos' }, { status: 400 })
    }
    if (full_name.length > 100) {
      return NextResponse.json({ error: 'El nombre es demasiado largo' }, { status: 400 })
    }
    if (!branch_id) {
      return NextResponse.json({ error: 'Tenés que asignar una sucursal al empleado' }, { status: 400 })
    }
    if (password.length < 8 || password.length > 72) {
      return NextResponse.json({ error: 'La contraseña debe tener entre 8 y 72 caracteres' }, { status: 400 })
    }
    // Un dueño solo puede crear gerentes o vendedores (nunca otro "owner")
    if (!['manager', 'seller'].includes(role)) {
      return NextResponse.json({ error: 'Rol inválido' }, { status: 400 })
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: 'Correo inválido' }, { status: 400 })
    }
    if (permissions !== undefined && permissions !== null && (typeof permissions !== 'object' || Array.isArray(permissions))) {
      return NextResponse.json({ error: 'Permisos inválidos' }, { status: 400 })
    }

    const supabase = createServerSupabase()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'No autenticado' }, { status: 401 })
    }

    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('id')
      .eq('owner_id', user.id)
      .single()

    if (bizError || !business) {
      return NextResponse.json({ error: 'No se encontró un negocio para este usuario' }, { status: 403 })
    }

    // Verificar que la sucursal indicada de verdad pertenezca a este negocio
    const { data: branch, error: branchError } = await supabase
      .from('branches')
      .select('id')
      .eq('id', branch_id)
      .eq('business_id', business.id)
      .single()

    if (branchError || !branch) {
      return NextResponse.json({ error: 'La sucursal indicada no es válida' }, { status: 400 })
    }

    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: 'Falta configurar SUPABASE_SERVICE_ROLE_KEY en el servidor' },
        { status: 500 }
      )
    }

    const supabaseAdmin = createServiceClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    })

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || 'No se pudo crear el usuario' },
        { status: 400 }
      )
    }

    // El trigger `handle_new_user` de la base de datos crea automáticamente un
    // negocio + sucursal + perfil "owner" para CUALQUIER usuario nuevo (pensado
    // para cuando un dueño se registra solo). Como este endpoint crea empleados,
    // hay que deshacer eso antes de insertar el perfil correcto del empleado.
    const { data: phantomProfile } = await supabaseAdmin
      .from('profiles')
      .select('id, business_id')
      .eq('user_id', authData.user.id)
      .maybeSingle()

    if (phantomProfile) {
      await supabaseAdmin.from('profiles').delete().eq('id', phantomProfile.id)
      await supabaseAdmin.from('branches').delete().eq('business_id', phantomProfile.business_id)
      await supabaseAdmin.from('businesses').delete().eq('id', phantomProfile.business_id)
    }

    // Crear el perfil real del empleado, en el negocio del dueño que hizo la petición
    const { error: profileError } = await supabaseAdmin.from('profiles').insert({
      user_id: authData.user.id,
      business_id: business.id,
      branch_id,
      role,
      full_name,
      email,
      active: true,
      permissions,
    })

    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(authData.user.id)
      return NextResponse.json({ error: profileError.message }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('employees/create:', err)
    return NextResponse.json({ error: 'Error inesperado' }, { status: 500 })
  }
}
