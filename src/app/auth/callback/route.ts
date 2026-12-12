import { createServerClient } from '@supabase/ssr'
import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'

// Solo se permiten rutas internas de la app (evita que alguien arme un enlace
// que, tras iniciar sesión, te mande a un sitio falso).
function safeNext(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) {
    return '/dashboard'
  }
  return value
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = safeNext(searchParams.get('next'))

  if (code) {
    const cookieStore = cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          get(name: string) {
            return cookieStore.get(name)?.value
          },
          set(name: string, value: string, options: any) {
            cookieStore.set({ name, value, ...options })
          },
          remove(name: string, options: any) {
            cookieStore.set({ name, value: '', ...options })
          },
        },
      }
    )
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) {
      // Si viene del registro o login con Google, guardamos qué versión de los
      // términos aceptó (solo la primera vez).
      const terms = searchParams.get('terms')
      if (terms && /^[0-9-]{10}$/.test(terms)) {
        const { data: { user } } = await supabase.auth.getUser()
        if (user && !user.user_metadata?.terms_accepted_at) {
          await supabase.auth.updateUser({ data: { terms_accepted_at: new Date().toISOString(), terms_version: terms } })
        }
      }
      return NextResponse.redirect(`${origin}${next}`)
    }
  }

  return NextResponse.redirect(`${origin}/login?error=No se pudo iniciar sesión`)
}
