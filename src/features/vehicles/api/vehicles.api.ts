import { apiGet } from '@/lib/http/client'
import { getPageInfo } from '@/lib/jsonapi/links'
import { indexIncluded } from '@/lib/jsonapi/normalize'
import type { CollectionDocument, SingleDocument } from '@/lib/jsonapi/types'
import type { RouteResource, VehicleResource } from '@/types/mbta'
import type { VehicleDetail, VehicleFilters, VehicleListParams, VehicleListResult } from '../types'
import { buildVehicleFilterParams } from '../utils/build-vehicle-params'
import { mapVehicle } from '../utils/map-vehicle'
import { mapVehicleDetail } from '../utils/map-vehicle-detail'

// Sparse fieldsets: hanya ambil atribut yang ditampilkan di card supaya payload kecil
const LIST_VEHICLE_FIELDS = ['label', 'current_status', 'latitude', 'longitude', 'updated_at']
const LIST_ROUTE_FIELDS = ['short_name', 'long_name', 'color', 'text_color', 'type']

/** Urutan stabil supaya item tidak "lompat" antar halaman saat data di-refresh. */
const LIST_SORT = 'label'

export async function fetchVehicles(
  { filters, page, limit }: VehicleListParams,
  signal?: AbortSignal,
): Promise<VehicleListResult> {
  const doc = await apiGet<CollectionDocument<VehicleResource, RouteResource>>('/vehicles', {
    signal,
    params: {
      ...buildVehicleFilterParams(filters),
      'page[limit]': limit,
      'page[offset]': (page - 1) * limit,
      sort: LIST_SORT,
      include: 'route',
      'fields[vehicle]': LIST_VEHICLE_FIELDS,
      'fields[route]': LIST_ROUTE_FIELDS,
    },
  })

  const included = indexIncluded(doc.included)
  return {
    items: doc.data.map((v) => mapVehicle(v, included)),
    ...getPageInfo(doc.links, limit),
  }
}

/**
 * MBTA tidak mengirim total count. Total = offset halaman terakhir + jumlah item di halaman itu.
 * Request ini sangat ringan (hanya field `label`).
 */
export async function fetchVehicleTotal(
  { filters, limit, lastOffset }: { filters: VehicleFilters; limit: number; lastOffset: number },
  signal?: AbortSignal,
): Promise<number> {
  const doc = await apiGet<CollectionDocument<VehicleResource>>('/vehicles', {
    signal,
    params: {
      ...buildVehicleFilterParams(filters),
      'page[limit]': limit,
      'page[offset]': lastOffset,
      sort: LIST_SORT,
      'fields[vehicle]': 'label',
    },
  })
  return lastOffset + doc.data.length
}

/** Detail satu kendaraan beserta rute, trip, dan halte saat ini. */
export async function fetchVehicleById(id: string, signal?: AbortSignal): Promise<VehicleDetail> {
  const doc = await apiGet<SingleDocument<VehicleResource>>(
    // ID bisa berisi karakter khusus (mis. "O-548CDFBD"), jadi di-encode
    `/vehicles/${encodeURIComponent(id)}`,
    { signal, params: { include: ['route', 'trip', 'stop'] } },
  )
  return mapVehicleDetail(doc.data, indexIncluded(doc.included))
}
