import type { SelectOption } from '@/components/ui/MultiSelectInfinite'
import { type IncludedIndex, resolveRelationship } from '@/lib/jsonapi/normalize'
import type { RouteResource, TripResource } from '@/types/mbta'
import type { Trip } from '../types'

const SERVICE_TIME_ZONE = 'America/New_York'
/** Hari layanan MBTA berlanjut sampai ±03.00 dini hari (perjalanan larut malam milik hari sebelumnya). */
const SERVICE_DAY_START_HOUR = 3

/**
 * Tanggal layanan (YYYY-MM-DD) di zona waktu Boston, bukan zona waktu pengguna.
 * Contoh: 02.14 Boston tanggal 30 → tanggal layanan masih 29.
 */
export function getServiceDate(now: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: SERVICE_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(now)

  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value)
  const date = new Date(Date.UTC(get('year'), get('month') - 1, get('day')))
  if (get('hour') < SERVICE_DAY_START_HOUR) date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

export function mapTrip(resource: TripResource, included?: IncludedIndex): Trip {
  const a = resource.attributes
  const route = included
    ? resolveRelationship<RouteResource>(resource.relationships?.route, included)
    : null
  return {
    id: resource.id,
    headsign: a.headsign,
    name: a.name,
    directionId: a.direction_id,
    routeId: resource.relationships?.route?.data?.id ?? null,
    route: route
      ? {
          name: route.attributes.short_name || route.attributes.long_name || route.id,
          directionNames: route.attributes.direction_names ?? [],
        }
      : null,
    departureTime: null,
  }
}

const serviceTimeFormatter = new Intl.DateTimeFormat('id-ID', {
  timeZone: SERVICE_TIME_ZONE,
  hour: '2-digit',
  minute: '2-digit',
})

/** Jam jadwal ditampilkan dalam waktu Boston (zona jadwal MBTA), mis. "04.57". */
export function formatServiceTime(iso: string | null | undefined): string | null {
  if (!iso) return null
  const time = Date.parse(iso)
  return Number.isNaN(time) ? null : serviceTimeFormatter.format(time)
}

/**
 * Banyak trip punya headsign sama ("Alewife"), jadi deskripsi memuat
 * nomor trip + rute + arah supaya tiap opsi bisa dibedakan.
 * Info rute diambil dari trip itu sendiri (include=route), jadi tidak bergantung
 * pada halaman dropdown rute yang sudah dimuat.
 */
export function toTripOption(trip: Trip): SelectOption {
  const route = trip.route
  const departure = formatServiceTime(trip.departureTime)
  const direction =
    trip.directionId !== null ? (route?.directionNames[trip.directionId] ?? null) : null
  return {
    value: trip.id,
    // Headsign = tujuan yang tertulis di papan kendaraan; sama untuk ratusan trip, jadi diberi awalan
    label: trip.headsign ? `Tujuan: ${trip.headsign}` : `Trip ${trip.id}`,
    description: [
      departure && `Berangkat ${departure}`,
      `Trip ${trip.name || trip.id}`,
      route?.name ?? trip.routeId,
      direction && `arah ${direction}`,
    ]
      .filter(Boolean)
      .join(' · '),
  }
}
