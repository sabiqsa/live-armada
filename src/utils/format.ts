const LOCALE = 'id-ID'

const relativeFormatter = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' })

const dateTimeFormatter = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  timeZoneName: 'short',
})

const timeFormatter = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
})

const parse = (value: string | number | null | undefined): number | null => {
  if (value === null || value === undefined) return null
  const time = typeof value === 'number' ? value : Date.parse(value)
  return Number.isNaN(time) ? null : time
}

/** "15 detik yang lalu", "3 menit yang lalu". Untuk tampilan utama di card. */
export function formatRelativeTime(value: string | null | undefined, now = Date.now()): string {
  const time = parse(value)
  if (time === null) return '—'

  const diffSec = Math.round((time - now) / 1000)
  const abs = Math.abs(diffSec)
  if (abs < 45) return relativeFormatter.format(diffSec, 'second')
  if (abs < 45 * 60) return relativeFormatter.format(Math.round(diffSec / 60), 'minute')
  if (abs < 22 * 3600) return relativeFormatter.format(Math.round(diffSec / 3600), 'hour')
  return relativeFormatter.format(Math.round(diffSec / 86_400), 'day')
}

/** Waktu absolut di zona waktu pengguna, lengkap dengan nama zona (mis. "WIB"). */
export function formatDateTime(value: string | number | null | undefined): string {
  const time = parse(value)
  return time === null ? '—' : dateTimeFormatter.format(time)
}

export function formatTime(value: string | number | null | undefined): string {
  const time = parse(value)
  return time === null ? '—' : timeFormatter.format(time)
}

/** Koordinat 5 desimal (~1 meter), cukup presisi untuk posisi kendaraan. */
export function formatCoordinate(value: number | null | undefined): string {
  return value === null || value === undefined || Number.isNaN(value) ? '—' : value.toFixed(5)
}

export function formatNumber(value: number): string {
  return value.toLocaleString(LOCALE)
}

/** Data posisi dianggap basi jika tidak diperbarui lebih lama dari ini */
export const STALE_AFTER_MS = 10 * 60_000

/** true jika `updatedAt` lebih tua dari batas (default 10 menit). Nilai kosong/rusak → bukan basi. */
export function isStale(
  updatedAt: string | null | undefined,
  now = Date.now(),
  thresholdMs = STALE_AFTER_MS,
): boolean {
  const time = parse(updatedAt)
  return time !== null && now - time > thresholdMs
}
