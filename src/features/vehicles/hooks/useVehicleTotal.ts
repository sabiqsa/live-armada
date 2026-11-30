import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { vehicleKeys } from '../api/keys'
import { fetchVehicleTotal } from '../api/vehicles.api'
import type { VehicleListParams, VehicleListResult } from '../types'
import { pollUnlessRateLimited } from './useVehicles'

const TOTAL_REFRESH_MS = 60_000

interface Options {
  params: VehicleListParams
  /** Hasil useVehicles untuk params yang SAMA (bukan placeholder dari params lama) */
  list: VehicleListResult | undefined
}

/**
 * Total kendaraan untuk teks "Menampilkan x–y dari N".
 * - Jika sedang di halaman terakhir, total langsung dihitung tanpa request tambahan.
 * - Selain itu, ambil halaman terakhir (field minimal). Key tidak bergantung pada `page`,
 *   jadi pindah halaman tidak memicu request total lagi.
 */
export function useVehicleTotal({ params, list }: Options) {
  const { filters, limit, page } = params
  const lastOffset = list?.lastOffset
  // `===` bukan `>=`: halaman di luar jangkauan (data kosong) tidak boleh dipakai menghitung total
  const isOnLastPage = list !== undefined && page === list.totalPages

  const query = useQuery({
    queryKey: vehicleKeys.total({ filters, limit, lastOffset: lastOffset ?? -1 }),
    queryFn: ({ signal }) =>
      fetchVehicleTotal({ filters, limit, lastOffset: lastOffset ?? 0 }, signal),
    enabled: lastOffset !== undefined && !isOnLastPage,
    placeholderData: keepPreviousData,
    // Total jarang berubah drastis: cukup diperbarui tiap menit
    refetchInterval: pollUnlessRateLimited(TOTAL_REFRESH_MS),
  })

  if (isOnLastPage && lastOffset !== undefined) {
    return { total: lastOffset + list.items.length, isLoading: false }
  }
  return { total: query.data, isLoading: query.data === undefined }
}
