import { useId, useMemo, useState } from 'react'
import { TbFilter, TbFilterOff } from 'react-icons/tb'
import { Button } from '@/components/ui/Button'
import { type InfiniteSource, MultiSelectInfinite } from '@/components/ui/MultiSelectInfinite'
import { useInfiniteRoutes } from '@/features/routes/hooks/useInfiniteRoutes'
import { toRouteOption } from '@/features/routes/utils/route-utils'
import { useInfiniteTrips } from '@/features/trips/hooks/useInfiniteTrips'
import { toTripOption } from '@/features/trips/utils/trip-utils'
import type { VehicleFilters } from '@/features/vehicles/types'
import { cn } from '@/utils/cn'

interface VehicleFilterBarProps {
  filters: VehicleFilters
  onChange: (filters: VehicleFilters) => void
  onClear: () => void
}

function toSource(query: {
  isLoading: boolean
  isError: boolean
  error: unknown
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: (options?: { cancelRefetch?: boolean }) => unknown
  refetch: () => unknown
}): InfiniteSource {
  return {
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
    hasNextPage: query.hasNextPage,
    isFetchingNextPage: query.isFetchingNextPage,
    // cancelRefetch: false → panggilan saat halaman sebelumnya masih dimuat diabaikan,
    // bukan membatalkan & mengulang (penting saat pencarian memuat semua halaman berurutan)
    fetchNextPage: () => void query.fetchNextPage({ cancelRefetch: false }),
    refetch: () => void query.refetch(),
  }
}

/**
 * Komposisi fitur routes + trips menjadi filter kendaraan.
 * Ada di layer `pages` karena menggabungkan beberapa fitur (fitur tidak saling import).
 */
export function VehicleFilterBar({ filters, onChange, onClear }: VehicleFilterBarProps) {
  const panelId = useId()
  const [isOpen, setIsOpen] = useState(false)
  const { routeIds, tripIds } = filters
  const activeCount = routeIds.length + tripIds.length

  const routesQuery = useInfiniteRoutes()
  const tripsQuery = useInfiniteTrips(routeIds)

  const routeOptions = useMemo(() => routesQuery.routes.map(toRouteOption), [routesQuery.routes])
  const tripOptions = useMemo(() => tripsQuery.trips.map(toTripOption), [tripsQuery.trips])

  const handleRoutesChange = (nextRouteIds: string[]) => {
    // Buang trip yang rutenya tidak lagi dipilih (trip yang rutenya belum diketahui dibiarkan)
    const tripRoute = new Map(tripsQuery.trips.map((t) => [t.id, t.routeId]))
    const nextTripIds = tripIds.filter((id) => {
      const routeId = tripRoute.get(id)
      return routeId === undefined || routeId === null || nextRouteIds.includes(routeId)
    })
    onChange({ routeIds: nextRouteIds, tripIds: nextRouteIds.length > 0 ? nextTripIds : [] })
  }

  const hasRoutes = routeIds.length > 0

  return (
    <section
      aria-label="Filter kendaraan"
      className="rounded-card border border-line bg-card p-3 sm:p-4"
    >
      {/* Mobile: panel filter bisa dibuka-tutup supaya daftar kendaraan langsung terlihat */}
      <div className="flex items-center justify-between gap-2 md:hidden">
        <Button
          variant="secondary"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={() => setIsOpen((open) => !open)}
        >
          <TbFilter aria-hidden className="size-4" />
          Filter{activeCount > 0 && ` (${activeCount})`}
        </Button>
        {activeCount > 0 && (
          <Button variant="ghost" onClick={onClear}>
            Reset
          </Button>
        )}
      </div>

      <div
        id={panelId}
        className={cn(
          'gap-4 md:grid md:grid-cols-2 md:items-start',
          isOpen ? 'mt-3 grid md:mt-0' : 'hidden',
        )}
      >
        <MultiSelectInfinite
          label="Rute"
          noun="rute"
          placeholder="Cari rute (nama, nomor, jenis)…"
          value={routeIds}
          onChange={handleRoutesChange}
          options={routeOptions}
          source={toSource(routesQuery)}
        />
        <MultiSelectInfinite
          label="Trip (perjalanan)"
          noun="trip"
          placeholder={
            hasRoutes ? 'Cari trip (tujuan, nomor, arah)…' : 'Pilih rute terlebih dahulu'
          }
          value={tripIds}
          onChange={(nextTripIds) => onChange({ routeIds, tripIds: nextTripIds })}
          options={tripOptions}
          source={toSource(tripsQuery)}
          disabled={!hasRoutes}
          hint={
            hasRoutes
              ? 'Trip hari ini pada rute terpilih. Jam berangkat dalam waktu Boston.'
              : 'Daftar trip muncul setelah minimal satu rute dipilih.'
          }
          fallbackLabel={(id) => `Trip ${id}`}
        />
      </div>

      {activeCount > 0 && (
        <div className="mt-3 hidden justify-end border-t border-line pt-3 md:flex">
          <Button variant="ghost" size="sm" onClick={onClear}>
            <TbFilterOff aria-hidden className="size-4" />
            Reset semua filter
          </Button>
        </div>
      )}
    </section>
  )
}
