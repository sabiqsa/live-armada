import { lazy, Suspense } from 'react'
import { TbFilterOff } from 'react-icons/tb'
import { Button } from '@/components/ui/Button'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { VehicleList } from '@/features/vehicles/components/VehicleList'
import { useSelectedVehicleParam } from '@/features/vehicles/hooks/useSelectedVehicleParam'
import { useVehicleFilterParams } from '@/features/vehicles/hooks/useVehicleFilterParams'
import { VehicleFilterBar } from './VehicleFilterBar'

// Popup detail (+ Dialog) hanya diunduh saat kendaraan pertama kali dibuka
const VehicleDetailModal = lazy(() =>
  import('@/features/vehicles/components/VehicleDetailModal').then((m) => ({
    default: m.VehicleDetailModal,
  })),
)

export function VehiclesPage() {
  const { filters, setFilters, clearFilters } = useVehicleFilterParams()
  const { selectedId, open, close } = useSelectedVehicleParam()
  const hasFilters = filters.routeIds.length > 0 || filters.tripIds.length > 0

  return (
    <section aria-labelledby="vehicles-title" className="flex flex-col gap-4">
      <header>
        <h1 id="vehicles-title" className="text-2xl font-bold text-brand-900">
          Daftar Kendaraan
        </h1>
        <p className="mt-1 text-sm text-ink-muted">Posisi dan status armada secara real-time.</p>
      </header>

      <VehicleFilterBar filters={filters} onChange={setFilters} onClear={clearFilters} />

      <VehicleList
        filters={filters}
        onSelect={(vehicle) => open(vehicle.id)}
        emptyAction={
          hasFilters && (
            <Button variant="secondary" size="sm" onClick={clearFilters}>
              <TbFilterOff aria-hidden className="size-4" />
              Reset filter
            </Button>
          )
        }
      />

      {selectedId !== null && (
        <Suspense fallback={<ProgressBar active fixedTop label="Membuka detail kendaraan" />}>
          <VehicleDetailModal vehicleId={selectedId} onClose={close} />
        </Suspense>
      )}
    </section>
  )
}
