import type { CSSProperties } from 'react'
import { TbRefresh } from 'react-icons/tb'
import { getRouteTypeMeta } from '@/lib/mbta/route-type'
import { formatCoordinate, formatDateTime, formatRelativeTime, isStale } from '@/utils/format'
import type { Vehicle } from '../types'
import { RouteChip } from './RouteChip'
import { StaleBadge } from './StaleBadge'
import { StatusBadge } from './StatusBadge'
import { VehicleTypeIcon } from './VehicleTypeIcon'
import styles from './VehicleCard.module.scss'

interface VehicleCardProps {
  vehicle: Vehicle
  now: number
  onSelect?: (vehicle: Vehicle) => void
}

export function VehicleCard({ vehicle, now, onSelect }: VehicleCardProps) {
  const accent = vehicle.route?.color ? `#${vehicle.route.color}` : undefined

  return (
    <article
      className={styles.card}
      style={{ '--route-color': accent } as CSSProperties}
      data-interactive={onSelect ? true : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <VehicleTypeIcon type={vehicle.route?.type} decorative />
          <div className="min-w-0">
            <h3
              className="truncate text-base leading-tight font-bold text-ink"
              title={vehicle.label}
            >
              {onSelect ? (
                // Pola "stretched button": seluruh card bisa diklik, tapi markup tetap valid
                // (heading/dl tidak boleh berada di dalam <button>)
                <button
                  type="button"
                  className={styles.stretched}
                  onClick={() => onSelect(vehicle)}
                  aria-label={`Lihat detail kendaraan ${vehicle.label}`}
                >
                  {vehicle.label}
                </button>
              ) : (
                vehicle.label
              )}
            </h3>
            {/* Jenis kendaraan sebagai teks: ikon bus & LRT mirip di ukuran kecil */}
            <p className="text-xs text-ink-muted">{getRouteTypeMeta(vehicle.route?.type).label}</p>
          </div>
        </div>
        {/* Chip rute maksimal setengah lebar header supaya nama panjang tidak mendesak label */}
        {vehicle.route && (
          <div className="flex max-w-[50%] min-w-0 shrink-0 justify-end">
            <RouteChip route={vehicle.route} />
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1">
        <StatusBadge status={vehicle.status} />
      </div>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
        <div className="min-w-0">
          <dt className="text-xs text-ink-muted">Latitude</dt>
          <dd className="truncate font-bold tabular-nums">{formatCoordinate(vehicle.latitude)}</dd>
        </div>
        <div className="min-w-0">
          <dt className="text-xs text-ink-muted">Longitude</dt>
          <dd className="truncate font-bold tabular-nums">{formatCoordinate(vehicle.longitude)}</dd>
        </div>
      </dl>

      <p className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-line pt-3 text-xs text-ink-muted">
        <TbRefresh aria-hidden className="size-3.5 shrink-0" />
        <span>Diperbarui</span>
        <time
          dateTime={vehicle.updatedAt ?? undefined}
          title={formatDateTime(vehicle.updatedAt)}
          className="font-bold text-ink"
        >
          {formatRelativeTime(vehicle.updatedAt, now)}
        </time>
        {isStale(vehicle.updatedAt, now) && <StaleBadge />}
      </p>
    </article>
  )
}
