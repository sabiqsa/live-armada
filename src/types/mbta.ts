/**
 * Tipe resource MBTA V3 (JSON:API) yang dipakai aplikasi.
 * Hanya atribut yang benar-benar dipakai yang didefinisikan; semua nullable karena
 * data real-time MBTA sering kosong untuk sebagian kendaraan.
 */
import type { Relationship, Resource } from '@/lib/jsonapi/types'

export type VehicleStatus = 'INCOMING_AT' | 'STOPPED_AT' | 'IN_TRANSIT_TO'

export interface VehicleAttributes {
  label: string | null
  current_status: VehicleStatus | null
  latitude: number | null
  longitude: number | null
  updated_at: string | null
  bearing?: number | null
  speed?: number | null
  direction_id?: 0 | 1 | null
  current_stop_sequence?: number | null
  occupancy_status?: OccupancyStatus | null
  revenue?: 'REVENUE' | 'NON_REVENUE' | null
  carriages?: CarriageAttributes[] | null
}

export type OccupancyStatus =
  | 'EMPTY'
  | 'MANY_SEATS_AVAILABLE'
  | 'FEW_SEATS_AVAILABLE'
  | 'STANDING_ROOM_ONLY'
  | 'CRUSHED_STANDING_ROOM_ONLY'
  | 'FULL'
  | 'NOT_ACCEPTING_PASSENGERS'
  | 'NO_DATA_AVAILABLE'
  | 'NOT_BOARDABLE'

export interface CarriageAttributes {
  label: string | null
  occupancy_status: OccupancyStatus | null
  occupancy_percentage: number | null
}

export type VehicleResource = Resource<
  'vehicle',
  VehicleAttributes,
  {
    route: Relationship<'route'>
    trip: Relationship<'trip'>
    stop: Relationship<'stop'>
  }
>

/** 0 Light rail · 1 Subway · 2 Commuter rail · 3 Bus · 4 Ferry */
export type RouteType = 0 | 1 | 2 | 3 | 4

export interface RouteAttributes {
  short_name: string | null
  long_name: string | null
  color: string | null
  text_color: string | null
  type: RouteType | null
  description?: string | null
  direction_names?: Array<string | null> | null
  direction_destinations?: Array<string | null> | null
}

export type RouteResource = Resource<'route', RouteAttributes>

export interface TripAttributes {
  headsign: string | null
  name: string | null
  direction_id: 0 | 1 | null
  block_id?: string | null
}

export type TripResource = Resource<'trip', TripAttributes, { route: Relationship<'route'> }>

export interface StopAttributes {
  name: string | null
  description?: string | null
  platform_name?: string | null
  latitude?: number | null
  longitude?: number | null
}

export type StopResource = Resource<'stop', StopAttributes>

export interface ScheduleAttributes {
  departure_time: string | null
  arrival_time: string | null
  stop_sequence: number | null
}

export type ScheduleResource = Resource<
  'schedule',
  ScheduleAttributes,
  { trip: Relationship<'trip'> }
>
