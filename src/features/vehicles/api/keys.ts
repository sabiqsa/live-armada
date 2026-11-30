import type { VehicleFilters, VehicleListParams } from '../types'

/** Query key factory: satu-satunya tempat key 'vehicles' didefinisikan. */
export const vehicleKeys = {
  all: ['vehicles'] as const,
  lists: () => [...vehicleKeys.all, 'list'] as const,
  list: (params: VehicleListParams) => [...vehicleKeys.lists(), params] as const,
  totals: () => [...vehicleKeys.all, 'total'] as const,
  total: (params: { filters: VehicleFilters; limit: number; lastOffset: number }) =>
    [...vehicleKeys.totals(), params] as const,
  detail: (id: string) => [...vehicleKeys.all, 'detail', id] as const,
}
