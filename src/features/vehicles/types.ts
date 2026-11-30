import type { OccupancyStatus, RouteType, VehicleStatus } from '@/types/mbta'

/** Bentuk data kendaraan yang dipakai UI (sudah dirapikan dari JSON:API). */
export interface Vehicle {
  id: string
  label: string
  status: VehicleStatus | null
  latitude: number | null
  longitude: number | null
  updatedAt: string | null
  routeId: string | null
  tripId: string | null
  stopId: string | null
  route: VehicleRouteSummary | null
}

export interface VehicleRouteSummary {
  id: string
  name: string
  longName: string | null
  /** Hex tanpa '#', dari API */
  color: string | null
  textColor: string | null
  type: RouteType | null
}

/** Data lengkap untuk popup detail (GET /vehicles/{id}?include=route,trip,stop). */
export interface VehicleDetail extends Vehicle {
  bearing: number | null
  /** meter per detik, sesuai API */
  speed: number | null
  directionId: 0 | 1 | null
  currentStopSequence: number | null
  occupancyStatus: OccupancyStatus | null
  revenue: 'REVENUE' | 'NON_REVENUE' | null
  carriages: Array<{
    label: string
    occupancyStatus: OccupancyStatus | null
    occupancyPercentage: number | null
  }>
  /** Nama & tujuan arah perjalanan, mis. "North" → "Oak Grove" */
  direction: { name: string | null; destination: string | null } | null
  routeDescription: string | null
  trip: { id: string; headsign: string | null; name: string | null } | null
  stop: {
    id: string
    name: string
    platformName: string | null
    latitude: number | null
    longitude: number | null
  } | null
}

export interface VehicleFilters {
  routeIds: string[]
  tripIds: string[]
}

export interface VehicleListParams {
  filters: VehicleFilters
  page: number
  limit: number
}

export interface VehicleListResult {
  items: Vehicle[]
  /** Offset halaman terakhir (dari links.last) */
  lastOffset: number
  totalPages: number
}
