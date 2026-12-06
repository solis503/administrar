// Defensa extra contra CSRF: si la petición trae cabecera Origin, tiene que venir
// del mismo sitio que la sirve. Las peticiones de otros sitios se rechazan.
export function isSameOrigin(req: Request): boolean {
  const origin = req.headers.get('origin')
  if (!origin) return true
  const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
  try {
    return !!host && new URL(origin).host === host
  } catch {
    return false
  }
}
