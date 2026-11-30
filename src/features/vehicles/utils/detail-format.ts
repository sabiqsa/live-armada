import type { OccupancyStatus } from '@/types/mbta'

const OCCUPANCY_LABEL: Record<OccupancyStatus, string> = {
  EMPTY: 'Kosong',
  MANY_SEATS_AVAILABLE: 'Banyak kursi kosong',
  FEW_SEATS_AVAILABLE: 'Sedikit kursi kosong',
  STANDING_ROOM_ONLY: 'Hanya tempat berdiri',
  CRUSHED_STANDING_ROOM_ONLY: 'Sangat padat',
  FULL: 'Penuh',
  NOT_ACCEPTING_PASSENGERS: 'Tidak menerima penumpang',
  NO_DATA_AVAILABLE: 'Tidak ada data',
  NOT_BOARDABLE: 'Tidak bisa dinaiki',
}

export function formatOccupancy(status: OccupancyStatus | null | undefined): string {
  return status ? (OCCUPANCY_LABEL[status] ?? status) : 'Tidak ada data'
}

const COMPASS = [
  'Utara',
  'Timur Laut',
  'Timur',
  'Tenggara',
  'Selatan',
  'Barat Daya',
  'Barat',
  'Barat Laut',
]

/** 30 → "30° (Timur Laut)". Bearing = derajat searah jarum jam dari utara. */
export function formatBearing(bearing: number | null | undefined): string {
  if (bearing === null || bearing === undefined || Number.isNaN(bearing)) return '—'
  const normalized = ((bearing % 360) + 360) % 360
  const direction = COMPASS[Math.round(normalized / 45) % 8]
  return `${Math.round(normalized)}° (${direction})`
}

/** API memberi m/s → tampilkan km/jam. */
export function formatSpeed(metersPerSecond: number | null | undefined): string {
  if (metersPerSecond === null || metersPerSecond === undefined) return '—'
  return `${Math.round(metersPerSecond * 3.6)} km/jam`
}

export function formatRevenue(revenue: 'REVENUE' | 'NON_REVENUE' | null | undefined): string {
  if (revenue === 'REVENUE') return 'Melayani penumpang'
  if (revenue === 'NON_REVENUE') return 'Tidak melayani penumpang'
  return '—'
}
