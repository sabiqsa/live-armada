import { apiGet } from '@/lib/http/client'
import { getNextOffset } from '@/lib/jsonapi/links'
import { indexIncluded } from '@/lib/jsonapi/normalize'
import type { CollectionDocument } from '@/lib/jsonapi/types'
import type { RouteResource, ScheduleResource, TripResource } from '@/types/mbta'
import type { TripPage } from '../types'
import { mapTrip } from '../utils/trip-utils'

export const TRIP_PAGE_SIZE = 30

export const tripKeys = {
  all: ['trips'] as const,
  infinite: (params: { routeIds: string[]; date: string }) =>
    [...tripKeys.all, 'infinite', params] as const,
}

/**
 * MBTA: /trips WAJIB punya filter (route/id/route_pattern/name), tanpa filter → 400.
 * Karena itu trip selalu diambil berdasarkan rute yang dipilih, untuk tanggal layanan hari ini.
 */
export async function fetchTripsPage(
  { routeIds, date, offset }: { routeIds: string[]; date: string; offset: number },
  signal?: AbortSignal,
): Promise<TripPage> {
  const doc = await apiGet<CollectionDocument<TripResource, RouteResource>>('/trips', {
    signal,
    params: {
      'filter[route]': routeIds,
      'filter[date]': date,
      'page[offset]': offset,
      'page[limit]': TRIP_PAGE_SIZE,
      'fields[trip]': ['headsign', 'name', 'direction_id', 'route'],
      // Nama rute + nama arah ikut di respons yang sama (bukan request terpisah)
      include: 'route',
      'fields[route]': ['short_name', 'long_name', 'direction_names'],
    },
  })
  const included = indexIncluded(doc.included)
  const items = doc.data.map((trip) => mapTrip(trip, included))
  const departures = await fetchFirstDepartures(
    items.map((t) => t.id),
    signal,
  )

  return {
    items: items.map((trip) => ({ ...trip, departureTime: departures.get(trip.id) ?? null })),
    nextOffset: getNextOffset(doc.links),
  }
}

/**
 * Jam berangkat dari halte pertama untuk sekumpulan trip (satu request untuk satu halaman).
 * /trips tidak punya data jam dan tidak bisa meng-include jadwal, jadi diambil dari /schedules.
 * Bersifat tambahan: jika gagal, daftar trip tetap tampil tanpa jam (kecuali request dibatalkan).
 */
export async function fetchFirstDepartures(
  tripIds: string[],
  signal?: AbortSignal,
): Promise<Map<string, string>> {
  const departures = new Map<string, string>()
  if (tripIds.length === 0) return departures
  try {
    const doc = await apiGet<CollectionDocument<ScheduleResource>>('/schedules', {
      signal,
      params: {
        'filter[trip]': tripIds,
        'filter[stop_sequence]': 'first',
        'fields[schedule]': ['departure_time'],
      },
    })
    for (const schedule of doc.data) {
      const tripId = schedule.relationships?.trip?.data?.id
      const time = schedule.attributes.departure_time
      if (tripId && time) departures.set(tripId, time)
    }
  } catch (error) {
    if (signal?.aborted) throw error
  }
  return departures
}
