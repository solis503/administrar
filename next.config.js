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
  // Política de contenido obligatoria: el navegador solo carga scripts, estilos e
  // imágenes de la propia app y de Supabase, y solo se conecta a esos sitios. Si
  // alguien lograra meter código, no podría mandar datos a otro servidor.
  {
    key: 'Content-Security-Policy',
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
