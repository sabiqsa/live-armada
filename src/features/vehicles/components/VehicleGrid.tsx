import type { ComponentProps } from 'react'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils/cn'
import type { Vehicle } from '../types'
import { VehicleCard } from './VehicleCard'

// Mobile-first: 1 → 2 (sm) → 3 (lg) → 4 (xl) kolom
const GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4'

function GridList({ className, ...props }: ComponentProps<'ul'>) {
  return <ul role="list" className={cn(GRID, className)} {...props} />
}

interface VehicleGridProps {
  vehicles: Vehicle[]
  now: number
  /** true saat menampilkan data halaman sebelumnya sambil menunggu data baru */
  isStale?: boolean
  onSelect?: (vehicle: Vehicle) => void
}

export function VehicleGrid({ vehicles, now, isStale, onSelect }: VehicleGridProps) {
  return (
    <GridList
      aria-busy={isStale}
      className={cn('transition-opacity', isStale && 'pointer-events-none opacity-60')}
    >
      {vehicles.map((vehicle) => (
        <li key={vehicle.id}>
          <VehicleCard vehicle={vehicle} now={now} onSelect={onSelect} />
        </li>
      ))}
    </GridList>
  )
}

export function VehicleGridSkeleton({ count }: { count: number }) {
  return (
    <div role="status" aria-label="Memuat data kendaraan">
      <GridList>
        {Array.from({ length: count }, (_, i) => (
          <li key={i} className="rounded-card border border-line bg-card p-4">
            <div className="flex justify-between">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-5 w-10" />
            </div>
            <Skeleton className="mt-4 h-5 w-28 rounded-full" />
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Skeleton className="h-9" />
              <Skeleton className="h-9" />
            </div>
            <Skeleton className="mt-4 h-4 w-36" />
          </li>
        ))}
      </GridList>
    </div>
  )
}
