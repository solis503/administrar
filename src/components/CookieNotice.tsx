'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'

const KEY = 'fs_cookie_notice_v1'

export default function CookieNotice() {
  const [show, setShow] = useState(false)

  useEffect(() => {
    try { if (!localStorage.getItem(KEY)) setShow(true) } catch { setShow(true) }
  }, [])

  if (!show) return null

  const close = () => {
    try { localStorage.setItem(KEY, '1') } catch {}
    setShow(false)
  }

  return (
    <div className="fixed bottom-3 left-3 right-3 sm:left-auto sm:max-w-sm z-50 bg-gray-900 text-white text-sm rounded-xl shadow-xl p-4">
      <p className="mb-3">Usamos solo cookies necesarias para mantener tu sesión y que la app funcione. No usamos publicidad ni rastreo. <Link href="/legal/cookies" className="underline">Más información</Link></p>
      <button onClick={close} className="w-full py-2 rounded-lg bg-white text-gray-900 font-semibold">Entendido</button>
    </div>
  )
}
