import Link from 'next/link'
import { LEGAL } from '@/lib/legal-config'

export default function LegalLayout({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-3xl mx-auto px-4 py-4 flex items-center justify-between">
          <Link href="/login" className="font-bold text-blue-700">{LEGAL.brand}</Link>
          <nav className="flex gap-4 text-sm text-gray-600">
            <Link href="/legal/terminos" className="hover:text-blue-700">Términos</Link>
            <Link href="/legal/privacidad" className="hover:text-blue-700">Privacidad</Link>
            <Link href="/legal/cookies" className="hover:text-blue-700">Cookies</Link>
          </nav>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-8">
        <article className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sm:p-10 text-gray-700 leading-relaxed [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-gray-900 [&_h2]:mt-8 [&_h2]:mb-3 [&_p]:mb-3 [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-3 [&_li]:mb-1 [&_a]:text-blue-600 [&_a]:underline">
          <h1 className="text-3xl font-bold text-gray-900 mb-1">{title}</h1>
          <p className="text-sm text-gray-500 mb-6">Última actualización: {LEGAL.updated}</p>
          {children}
        </article>
        <p className="text-center text-xs text-gray-400 mt-6">© {new Date().getFullYear()} {LEGAL.brand}</p>
      </main>
    </div>
  )
}

export function Operator() {
  return (
    <>
      <strong>{LEGAL.brand}</strong>
      {LEGAL.legalName ? <> (operado por {LEGAL.legalName}{LEGAL.taxId ? `, ${LEGAL.taxId}` : ''})</> : null}
      , con domicilio en {LEGAL.address}
    </>
  )
}

// Enlaces cortos a las páginas legales, para pies de página.
export function LegalLinks({ className = '' }: { className?: string }) {
  return (
    <p className={className}>
      <Link href="/legal/terminos" className="underline">Términos</Link>
      {' · '}
      <Link href="/legal/privacidad" className="underline">Privacidad</Link>
      {' · '}
      <Link href="/legal/cookies" className="underline">Cookies</Link>
    </p>
  )
}
