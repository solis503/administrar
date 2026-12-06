/** @type {import('next').NextConfig} */
const securityHeaders = [
  // Evita que otro sitio meta tu app dentro de un iframe (clickjacking)
  { key: 'X-Frame-Options', value: 'DENY' },
  // El navegador no "adivina" tipos de archivo
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // No filtra la URL completa a otros sitios
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // La app no necesita cámara, micrófono ni ubicación
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  // Siempre HTTPS
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
  // Política de contenido en modo "solo reportar": no bloquea nada todavía, pero deja
  // ver en la consola del navegador qué se bloquearía. Cuando esté limpia se cambia
  // el nombre a 'Content-Security-Policy' para que sea obligatoria.
  {
    key: 'Content-Security-Policy-Report-Only',
    value: [
      "default-src 'self'",
      "script-src 'self' 'unsafe-inline'",
      "style-src 'self' 'unsafe-inline'",
      "img-src 'self' data: blob: https://*.supabase.co",
      "font-src 'self' data:",
      "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'none'",
    ].join('; '),
  },
]

const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }]
  },
}

module.exports = nextConfig
