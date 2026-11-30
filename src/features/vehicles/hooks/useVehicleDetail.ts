import { useQuery } from '@tanstack/react-query'
import { vehicleKeys } from '../api/keys'
import { fetchVehicleById } from '../api/vehicles.api'
import { pollUnlessRateLimited, VEHICLE_REFRESH_MS } from './useVehicles'

/** Detail kendaraan; ikut diperbarui berkala selama popup terbuka (posisi di peta ikut bergerak). */
export function useVehicleDetail(id: string | null) {
  return useQuery({
    queryKey: vehicleKeys.detail(id ?? ''),
    queryFn: ({ signal }) => fetchVehicleById(id as string, signal),
    enabled: id !== null,
    refetchInterval: pollUnlessRateLimited(VEHICLE_REFRESH_MS),
  })
}
