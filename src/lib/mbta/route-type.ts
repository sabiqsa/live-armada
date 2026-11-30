/**
 * Jenis rute MBTA (atribut `type` pada /routes, standar GTFS route_type).
 * Dipakai bersama oleh fitur vehicles & routes, jadi diletakkan di lib (bukan di salah satu fitur).
 *
 * Ikon dari Lucide karena Tabler tidak punya ikon LRT/trem & kereta bawah tanah yang berbeda;
 * gaya garisnya sama dengan Tabler sehingga tetap konsisten dengan ikon UI lain.
 */
import type { IconType } from 'react-icons'
import { LuBusFront, LuShip, LuTrainFront, LuTrainFrontTunnel, LuTramFront } from 'react-icons/lu'
import type { RouteType } from '@/types/mbta'

export interface RouteTypeMeta {
  label: string
  icon: IconType
}

const ROUTE_TYPES: Record<RouteType, RouteTypeMeta> = {
  // "Light rail" di GTFS (Green Line, Mattapan). Pakai istilah yang familiar di Jakarta.
  0: { label: 'LRT', icon: LuTramFront },
  // "Subway" di GTFS (Red, Orange, Blue Line). Padanan Jakarta: MRT.
  1: { label: 'MRT', icon: LuTrainFrontTunnel },
  2: { label: 'Kereta komuter', icon: LuTrainFront },
  3: { label: 'Bus', icon: LuBusFront },
  4: { label: 'Kapal feri', icon: LuShip },
}

/** Kendaraan tanpa rute (mis. sedang tidak melayani) atau jenis yang tidak dikenal */
const UNKNOWN_ROUTE_TYPE: RouteTypeMeta = { label: 'Kendaraan', icon: LuBusFront }

export function getRouteTypeMeta(type: RouteType | null | undefined): RouteTypeMeta {
  return (type !== null && type !== undefined && ROUTE_TYPES[type]) || UNKNOWN_ROUTE_TYPE
}

export function getRouteTypeLabel(type: RouteType | null | undefined): string | null {
  return type !== null && type !== undefined ? (ROUTE_TYPES[type]?.label ?? null) : null
}
