import { getRouteTypeMeta } from '@/lib/mbta/route-type'
import type { RouteType } from '@/types/mbta'
import { cn } from '@/utils/cn'

interface VehicleTypeIconProps {
  type: RouteType | null | undefined
  size?: 'sm' | 'md'
  /** true jika jenis kendaraan sudah ditulis sebagai teks di dekatnya (hindari dibaca dua kali) */
  decorative?: boolean
  className?: string
}

const SIZES = {
  sm: { box: 'size-8', icon: 'size-[1.125rem]' },
  md: { box: 'size-11', icon: 'size-6' },
}

/**
 * Ikon jenis kendaraan (bus, LRT, MRT, kereta komuter, feri) dari route type.
 * MBTA tidak menyediakan foto kendaraan, jadi ikon ini yang membedakan jenis armada secara visual.
 * Punya label aksesibel, kecuali `decorative` (jenis sudah ditulis sebagai teks di sebelahnya).
 */
export function VehicleTypeIcon({
  type,
  size = 'sm',
  decorative = false,
  className,
}: VehicleTypeIconProps) {
  const { label, icon: Icon } = getRouteTypeMeta(type)
  const s = SIZES[size]

  return (
    <span
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': label })}
      title={label}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-md bg-brand-100 text-brand-900',
        s.box,
        className,
      )}
    >
      <Icon aria-hidden className={s.icon} />
    </span>
  )
}
