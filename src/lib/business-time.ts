/**
 * Fechas y horas en la ZONA HORARIA DEL NEGOCIO, no en la del dispositivo.
 *
 * Antes, cada pantalla calculaba "hoy" con la hora y la zona horaria del aparato
 * (new Date(), getDate(), setHours...). Si una computadora tenía otra zona horaria
 * (por ejemplo UTC), a las 6 p. m. de El Salvador ya creía que era el día siguiente
 * y las ventas del día dejaban de aparecer. Con estas funciones, todos los aparatos
 * ven el mismo día: el del negocio.
 *
 * Si el negocio tiene la columna `timezone` (opcional), se usa esa. Si no, se usa
 * la de El Salvador.
 */

export const DEFAULT_TIMEZONE = 'America/El_Salvador'

/** Zona horaria del negocio, con El Salvador como valor por defecto. */
export function businessTimeZone(business?: { timezone?: string | null } | null): string {
  const tz = business?.timezone
  if (tz) {
    try {
      new Intl.DateTimeFormat('en-US', { timeZone: tz })
      return tz
    } catch {
      // zona inválida: usamos la de por defecto
    }
  }
  return DEFAULT_TIMEZONE
}

type Parts = { year: number; month: number; day: number; hour: number; minute: number; second: number }

const partsFormatters: Record<string, Intl.DateTimeFormat> = {}

function partsInZone(date: Date, timeZone: string): Parts {
  if (!partsFormatters[timeZone]) {
    partsFormatters[timeZone] = new Intl.DateTimeFormat('en-US', {
      timeZone,
      hourCycle: 'h23',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  }
  const out: Record<string, number> = {}
  for (const p of partsFormatters[timeZone].formatToParts(date)) {
    if (p.type !== 'literal') out[p.type] = Number(p.value)
  }
  return {
    year: out.year,
    month: out.month,
    day: out.day,
    hour: out.hour === 24 ? 0 : out.hour,
    minute: out.minute,
    second: out.second,
  }
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Fecha "AAAA-MM-DD" de un instante, vista en la zona del negocio. */
export function dateKeyInZone(date: Date, timeZone: string): string {
  const p = partsInZone(date, timeZone)
  return `${p.year}-${pad(p.month)}-${pad(p.day)}`
}

/** Fecha de hoy "AAAA-MM-DD" en la zona del negocio. */
export function todayKey(timeZone: string): string {
  return dateKeyInZone(new Date(), timeZone)
}

/** Suma (o resta) días a una fecha "AAAA-MM-DD". No depende de ninguna zona horaria. */
export function addDaysToKey(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number)
  const x = new Date(Date.UTC(y, m - 1, d + days))
  return `${x.getUTCFullYear()}-${pad(x.getUTCMonth() + 1)}-${pad(x.getUTCDate())}`
}

/** Día de la semana de una fecha "AAAA-MM-DD": 0 = domingo ... 6 = sábado. */
export function weekdayOfKey(key: string): number {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay()
}

/** Lunes de la semana de una fecha "AAAA-MM-DD". */
export function mondayKey(key: string): string {
  const wd = weekdayOfKey(key)
  return addDaysToKey(key, wd === 0 ? -6 : 1 - wd)
}

/** Primer día del mes de una fecha "AAAA-MM-DD". */
export function firstOfMonthKey(key: string): string {
  return `${key.slice(0, 8)}01`
}

/** Diferencia en minutos entre la hora de la zona y UTC en un instante dado. */
function offsetMinutes(date: Date, timeZone: string): number {
  const p = partsInZone(date, timeZone)
  const asUtc = Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000)
}

/** Instante real (UTC) que corresponde a una fecha y hora "de reloj" del negocio. */
export function zonedTimeToDate(key: string, time: string, timeZone: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  const [hh = 0, mm = 0, ss = 0] = time.split(':').map(Number)
  const wallAsUtc = Date.UTC(y, m - 1, d, hh, mm, ss)
  let guess = wallAsUtc - offsetMinutes(new Date(wallAsUtc), timeZone) * 60000
  // Segunda pasada por si hay cambio de horario cerca de esa hora
  guess = wallAsUtc - offsetMinutes(new Date(guess), timeZone) * 60000
  return new Date(guess)
}

/** Inicio del día (00:00:00.000) de una fecha "AAAA-MM-DD" en la zona del negocio. */
export function startOfDayInZone(key: string, timeZone: string): Date {
  return zonedTimeToDate(key, '00:00:00', timeZone)
}

/** Final del día (23:59:59.999) de una fecha "AAAA-MM-DD" en la zona del negocio. */
export function endOfDayInZone(key: string, timeZone: string): Date {
  return new Date(startOfDayInZone(addDaysToKey(key, 1), timeZone).getTime() - 1)
}

/** Fecha "AAAA-MM-DD" como Date al mediodía UTC, solo para mostrarla con formatKey. */
function keyToNoonUtc(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(Date.UTC(y, m - 1, d, 12))
}

/** Muestra una fecha "AAAA-MM-DD" (sin hora) con el formato pedido. */
export function formatKey(key: string, options: Intl.DateTimeFormatOptions): string {
  return keyToNoonUtc(key).toLocaleDateString('es', { ...options, timeZone: 'UTC' })
}

/** Muestra un instante con fecha y hora en la zona del negocio. */
export function formatDateTime(value: string | number | Date, timeZone: string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(value).toLocaleString('es', { ...(options || {}), timeZone })
}

/** Muestra solo la fecha de un instante en la zona del negocio. */
export function formatDate(value: string | number | Date, timeZone: string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(value).toLocaleDateString('es', { ...(options || {}), timeZone })
}

/** Muestra solo la hora de un instante en la zona del negocio. */
export function formatTime(value: string | number | Date, timeZone: string, options?: Intl.DateTimeFormatOptions): string {
  return new Date(value).toLocaleTimeString('es', { ...(options || { hour: '2-digit', minute: '2-digit' }), timeZone })
}
