'use client'
import { useState, useEffect, Suspense } from 'react'
import { createClient } from '@/lib/supabase-client'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { translations, type Lang } from '@/lib/i18n'
import { LEGAL } from '@/lib/legal-config'

function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [lang, setLang] = useState<Lang>('es')
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const t = translations[lang]

  // Si ya hay sesión válida, no pedir credenciales otra vez.
  // El freno de 15 s evita un ciclo login <-> dashboard.
  useEffect(() => {
    const check = async () => {
      try {
        const last = Number(sessionStorage.getItem('fs_autologin') || 0)
        if (Date.now() - last < 15000) return
        const { data: { session } } = await supabase.auth.getSession()
        if (session) {
          sessionStorage.setItem('fs_autologin', String(Date.now()))
          router.replace('/dashboard')
        }
      } catch {}
    }
    check()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    const { error } = await supabase.auth.signInWithPassword({ email, password })

    if (error) {
      setError(error.message === 'Invalid login credentials' ? 'Credenciales incorrectas' : error.message)
      setLoading(false)
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  const handleGoogleLogin = async () => {
    setGoogleLoading(true)
    setError('')
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/auth/callback?terms=${LEGAL.version}` },
    })
    if (error) {
      setError(error.message)
      setGoogleLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-4">
      <div className="absolute top-4 right-4 flex gap-2">
        <button onClick={() => setLang('es')} className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${lang === 'es' ? 'bg-white text-blue-700' : 'bg-white/20 text-white'}`}>🇪🇸 ES</button>
        <button onClick={() => setLang('en')} className={`px-3 py-1.5 rounded-lg text-sm font-semibold ${lang === 'en' ? 'bg-white text-blue-700' : 'bg-white/20 text-white'}`}>🇺🇸 EN</button>
      </div>

      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl mb-4">
            <svg className="w-8 h-8 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">{t.appName}</h1>
          <p className="text-gray-500 mt-1 text-sm">{t.tagline}</p>
        </div>

        {/* El texto del enlace (?error=...) nunca se muestra tal cual: alguien podría
            mandar un enlace con un mensaje falso. Solo mostramos un aviso fijo. */}
        {(error || searchParams.get('error')) && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm">
            {error || 'No se pudo iniciar sesión. Intentá de nuevo.'}
          </div>
        )}

        <button
          onClick={handleGoogleLogin}
          disabled={googleLoading}
          className="w-full flex items-center justify-center gap-3 py-3 rounded-xl border-2 border-gray-200 font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50 mb-5"
        >
          <GoogleIcon />
          {googleLoading ? '...' : 'Continuar con Google'}
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="flex-1 h-px bg-gray-200" />
          <span className="text-xs text-gray-400 font-medium">O con tu correo</span>
          <div className="flex-1 h-px bg-gray-200" />
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.email}</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500" placeholder="tu@email.com" />
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">{t.password}</label>
              <Link href="/forgot-password" className="text-xs text-blue-600 font-semibold">¿Olvidaste tu contraseña?</Link>
            </div>
            <input type="password" value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-3 rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={loading} className="w-full py-3.5 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-xl shadow-lg disabled:opacity-50">
            {loading ? '...' : t.submit}
          </button>
        </form>

        <p className="text-center text-gray-500 mt-6 text-sm">
          {t.noAccount} <Link href="/register" className="text-blue-600 font-bold">{t.register}</Link>
        </p>
        <p className="text-center text-gray-400 mt-4 text-xs">
          Al continuar aceptás los <Link href="/legal/terminos" className="underline">Términos</Link> y la <Link href="/legal/privacidad" className="underline">Privacidad</Link> · <Link href="/legal/cookies" className="underline">Cookies</Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800" />}>
      <LoginForm />
    </Suspense>
  )
}
