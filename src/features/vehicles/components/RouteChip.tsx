import { cn } from '@/utils/cn'
import { readableTextColor } from '@/utils/color'
import type { VehicleRouteSummary } from '../types'

/**
 * Chip rute dengan warna resmi rute dari API (mis. Red Line = merah).
 * Warna teks dicek kontrasnya: warna resmi MBTA tidak selalu lolos WCAG AA
 * (Orange Line: teks putih di atas oranye = 2.5:1), jadi teks disesuaikan otomatis.
 */
export function RouteChip({
  route,
  className,
}: {
  route: VehicleRouteSummary
  className?: string
}) {
  const background = route.color ? `#${route.color}` : undefined
  const color = route.color ? readableTextColor(route.color, route.textColor) : undefined

  return (
    <span
      // inline-block (bukan inline-flex): ellipsis "…" hanya bekerja pada elemen block/inline-block.
      // Lebar maksimum ditentukan parent; nama lengkap ada di tooltip (title).
      className={cn(
        'inline-block max-w-full truncate rounded px-1.5 py-0.5 align-middle text-xs font-bold ring-1 ring-black/10 ring-inset',
        className,
      )}
      style={{ background, color }}
      title={route.longName ?? route.name}
    >
      {route.name}
    </span>
  )
}
