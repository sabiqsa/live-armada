import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { isRateLimited } from '@/app/query-client'
import { vehicleKeys } from '../api/keys'
import { fetchVehicles } from '../api/vehicles.api'
import type { VehicleListParams } from '../types'

/**
 * Data kendaraan bersifat live: refresh tiap 30 detik selama tab aktif.
 * 30 detik (bukan lebih cepat) karena tanpa API key kuota MBTA sangat terbatas.
 */
export const VEHICLE_REFRESH_MS = 30_000

/** Hentikan polling saat kena rate limit, supaya tidak memperpanjang blokir. */
export function pollUnlessRateLimited(intervalMs: number) {
  return (query: { state: { error: unknown } }) =>
    isRateLimited(query.state.error) ? false : intervalMs
}

export function useVehicles(params: VehicleListParams) {
  return useQuery({
    queryKey: vehicleKeys.list(params),
    queryFn: ({ signal }) => fetchVehicles(params, signal),
    // Saat ganti halaman, data lama tetap tampil (redup) sampai data baru datang: tidak ada layout jump
    placeholderData: keepPreviousData,
    refetchInterval: pollUnlessRateLimited(VEHICLE_REFRESH_MS),
  })
}
