import { TbFlag, TbInfoCircle, TbMapPin, TbRoute } from 'react-icons/tb'
import { getRouteTypeMeta } from '@/lib/mbta/route-type'
import type { RouteType } from '@/types/mbta'
import { formatCoordinate, formatDateTime, formatRelativeTime, isStale } from '@/utils/format'
import type { VehicleDetail } from '../types'
import { formatBearing, formatOccupancy, formatRevenue, formatSpeed } from '../utils/detail-format'
import { getStatusMeta } from '../utils/status-map'
import { DetailItem, DetailSection } from './DetailSection'
import { RouteChip } from './RouteChip'
import { StaleBadge } from './StaleBadge'
import { StatusBadge } from './StatusBadge'

export function VehicleDetailContent({ vehicle, now }: { vehicle: VehicleDetail; now: number }) {
  const statusMeta = getStatusMeta(vehicle.status)
  const stopText = vehicle.stop
    ? `${vehicle.stop.name}${vehicle.stop.platformName ? ` · ${vehicle.stop.platformName}` : ''}`
    : null

  return (
    <div className="flex flex-col gap-5">
      <DetailSection title="Status & posisi" icon={TbMapPin}>
        <DetailItem label="Status saat ini" wide>
          <span className="flex flex-wrap items-center gap-2">
            <StatusBadge status={vehicle.status} />
          </span>
          {stopText && (
            <span className="mt-1 block font-normal">
              {statusMeta.phrase} <strong>{stopText}</strong>
            </span>
          )}
        </DetailItem>
        <DetailItem label="Latitude">
          <span className="tabular-nums">{formatCoordinate(vehicle.latitude)}</span>
        </DetailItem>
        <DetailItem label="Longitude">
          <span className="tabular-nums">{formatCoordinate(vehicle.longitude)}</span>
        </DetailItem>
        <DetailItem label="Arah hadap (bearing)">{formatBearing(vehicle.bearing)}</DetailItem>
        <DetailItem label="Kecepatan">{formatSpeed(vehicle.speed)}</DetailItem>
        <DetailItem label="Update terakhir" wide>
          <span className="flex flex-wrap items-center gap-2">
            <time dateTime={vehicle.updatedAt ?? undefined}>
              {formatRelativeTime(vehicle.updatedAt, now)}
            </time>
            {isStale(vehicle.updatedAt, now) && <StaleBadge />}
          </span>
          <span className="block text-xs font-normal text-ink-muted">
            {formatDateTime(vehicle.updatedAt)}
          </span>
        </DetailItem>
      </DetailSection>

      <DetailSection title="Rute" icon={TbRoute}>
        {vehicle.route ? (
          <>
            <DetailItem label="Nama rute">
              {/* Di detail, nama lengkap ditampilkan (boleh turun baris), bukan dipotong */}
              <RouteChip route={vehicle.route} className="whitespace-normal" />
            </DetailItem>
            <DetailItem label="Jenis">
              <VehicleTypeLabel type={vehicle.route.type} />
            </DetailItem>
            {vehicle.route.longName && vehicle.route.longName !== vehicle.route.name && (
              <DetailItem label="Trayek" wide>
                {vehicle.route.longName}
              </DetailItem>
            )}
            <DetailItem label="ID rute">
              <code>{vehicle.route.id}</code>
            </DetailItem>
            {vehicle.routeDescription && (
              <DetailItem label="Kategori">{vehicle.routeDescription}</DetailItem>
            )}
          </>
        ) : (
          <DetailItem label="Rute" wide>
            Kendaraan tidak sedang melayani rute.
          </DetailItem>
        )}
      </DetailSection>

      <DetailSection title="Trip (perjalanan)" icon={TbFlag}>
        {vehicle.trip ? (
          <>
            <DetailItem label="Tujuan (headsign)">{vehicle.trip.headsign}</DetailItem>
            <DetailItem label="ID trip">
              <code>{vehicle.trip.id}</code>
            </DetailItem>
            {vehicle.trip.name && <DetailItem label="Nomor trip">{vehicle.trip.name}</DetailItem>}
            <DetailItem label="Arah">
              {vehicle.direction?.name
                ? `${vehicle.direction.name}${vehicle.direction.destination ? ` → ${vehicle.direction.destination}` : ''}`
                : null}
            </DetailItem>
            <DetailItem label="Urutan halte">{vehicle.currentStopSequence}</DetailItem>
          </>
        ) : (
          <DetailItem label="Trip" wide>
            Tidak ada trip aktif (mis. kendaraan sedang menunggu di terminal).
          </DetailItem>
        )}
      </DetailSection>

      <DetailSection title="Informasi lain" icon={TbInfoCircle}>
        <DetailItem label="Status layanan">{formatRevenue(vehicle.revenue)}</DetailItem>
        <DetailItem label="Okupansi">{formatOccupancy(vehicle.occupancyStatus)}</DetailItem>
        <DetailItem label="ID kendaraan">
          <code>{vehicle.id}</code>
        </DetailItem>
        {vehicle.carriages.length > 0 && (
          <DetailItem label={`Gerbong (${vehicle.carriages.length})`} wide>
            <ul className="mt-1 flex flex-wrap gap-1.5 font-normal">
              {vehicle.carriages.map((c) => (
                <li
                  key={c.label}
                  className="rounded bg-surface-alt px-2 py-1 text-xs"
                  title={formatOccupancy(c.occupancyStatus)}
                >
                  <strong>{c.label}</strong>
                  {c.occupancyPercentage !== null && (
                    <span className="text-ink-muted"> · terisi {c.occupancyPercentage}%</span>
                  )}
                </li>
              ))}
            </ul>
          </DetailItem>
        )}
      </DetailSection>
    </div>
  )
}

function VehicleTypeLabel({ type }: { type: RouteType | null }) {
  const { label, icon: Icon } = getRouteTypeMeta(type)
  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon aria-hidden className="size-4 text-brand-600" />
      {label}
    </span>
  )
}
