import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'react-router'
import type { VehicleFilters } from '../types'

const MAX_VALUES = 50

function parseList(raw: string | null): string[] {
  if (!raw) return []
  const values = raw
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean)
  return [...new Set(values)].slice(0, MAX_VALUES)
}

/**
 * `?route=Red,28&trip=123` → { routeIds, tripIds }.
 * Trip hanya berlaku jika ada rute (sama seperti di UI: trip dipilih dari rute yang dipilih).
 */
export function parseVehicleFilters(searchParams: URLSearchParams): VehicleFilters {
  const routeIds = parseList(searchParams.get('route'))
  return {
    routeIds,
    tripIds: routeIds.length > 0 ? parseList(searchParams.get('trip')) : [],
  }
}

export function useVehicleFilterParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const routeParam = searchParams.get('route')
  const tripParam = searchParams.get('trip')

  // Identitas objek stabil selama isi URL sama → tidak memicu render/query ulang yang tidak perlu
  const filters = useMemo(
    () =>
      parseVehicleFilters(new URLSearchParams({ route: routeParam ?? '', trip: tripParam ?? '' })),
    [routeParam, tripParam],
  )

  const setFilters = useCallback(
    (next: VehicleFilters) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev)
        const write = (key: string, values: string[]) =>
          values.length > 0 ? params.set(key, values.join(',')) : params.delete(key)
        write('route', next.routeIds)
        write('trip', next.routeIds.length > 0 ? next.tripIds : [])
        params.delete('page') // filter berubah → kembali ke halaman 1
        return params
      })
    },
    [setSearchParams],
  )

  const clearFilters = useCallback(() => setFilters({ routeIds: [], tripIds: [] }), [setFilters])

  return { filters, setFilters, clearFilters }
}
