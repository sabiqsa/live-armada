import type { QueryParams } from '@/lib/http/client'
import type { VehicleFilters } from '../types'

/**
 * MBTA: `filter[trip]` TIDAK bisa digabung dengan filter lain.
 * Trip yang dipilih selalu milik rute yang dipilih, jadi saat ada trip cukup kirim
 * `filter[trip]` (hasilnya tetap irisan rute ∩ trip). Tanpa trip → `filter[route]`.
 */
export function buildVehicleFilterParams(filters: VehicleFilters): QueryParams {
  if (filters.tripIds.length > 0) return { 'filter[trip]': filters.tripIds }
  if (filters.routeIds.length > 0) return { 'filter[route]': filters.routeIds }
  return {}
}
