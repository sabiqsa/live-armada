import { Dialog, DialogBackdrop, DialogPanel, DialogTitle } from '@headlessui/react'
import { useQueryClient } from '@tanstack/react-query'
import { lazy, Suspense, useMemo } from 'react'
import { TbMapPinOff, TbX } from 'react-icons/tb'
import { ErrorState } from '@/components/feedback/ErrorState'
import { ProgressBar } from '@/components/ui/ProgressBar'
import { Skeleton } from '@/components/ui/Skeleton'
import { useNow } from '@/hooks/useNow'
import { getRouteTypeLabel } from '@/lib/mbta/route-type'
import { cn } from '@/utils/cn'
import { formatTime } from '@/utils/format'
import { vehicleKeys } from '../api/keys'
import { useVehicleDetail } from '../hooks/useVehicleDetail'
import type { Vehicle, VehicleListResult } from '../types'
import { RouteChip } from './RouteChip'
import { StatusBadge } from './StatusBadge'
import { VehicleTypeIcon } from './VehicleTypeIcon'
import { VehicleDetailContent } from './VehicleDetailContent'

// Leaflet hanya diunduh saat popup dibuka (chunk terpisah)
const VehicleMap = lazy(() => import('./VehicleMap'))

interface VehicleDetailModalProps {
  vehicleId: string | null
  onClose: () => void
}

/** Ambil data ringkas dari cache daftar supaya header popup langsung tampil tanpa menunggu. */
function usePreviewFromList(vehicleId: string | null): Vehicle | undefined {
  const queryClient = useQueryClient()
  return useMemo(() => {
    if (!vehicleId) return undefined
    for (const [, data] of queryClient.getQueriesData<VehicleListResult>({
      queryKey: vehicleKeys.lists(),
    })) {
      const found = data?.items.find((v) => v.id === vehicleId)
      if (found) return found
    }
    return undefined
  }, [queryClient, vehicleId])
}

export function VehicleDetailModal({ vehicleId, onClose }: VehicleDetailModalProps) {
  const { data, isPending, isError, error, refetch, isFetching, dataUpdatedAt } =
    useVehicleDetail(vehicleId)
  const preview = usePreviewFromList(vehicleId)
  const now = useNow()
  const header = data ?? preview

  // Gagal memuat (belum ada data sama sekali): sembunyikan kolom peta, jangan tampilkan
  // "lokasi tidak tersedia" karena lokasinya memang belum diketahui
  const showMap = !(isError && !data)
  const hasPosition = data !== undefined && data.latitude !== null && data.longitude !== null

  return (
    <Dialog open={vehicleId !== null} onClose={onClose} className="relative z-50">
      <DialogBackdrop className="fixed inset-0 bg-brand-900/50" />

      <div className="fixed inset-0 flex md:items-center md:justify-center md:p-6">
        <DialogPanel className="flex h-dvh w-full flex-col overflow-hidden bg-card md:h-auto md:max-h-[90dvh] md:max-w-5xl md:rounded-card md:shadow-xl">
          {/* Header: selalu terlihat, tombol tutup tidak ikut ter-scroll */}
          <div className="relative shrink-0 border-b border-line">
            <ProgressBar
              active={isFetching}
              label="Memuat detail kendaraan"
              className="absolute inset-x-0 top-0"
            />
            <div className="flex items-start gap-3 px-4 py-3 sm:px-5 sm:py-4">
              <VehicleTypeIcon type={header?.route?.type} size="md" decorative className="mt-0.5" />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-ink-muted">
                  {header?.route ? `${getRouteTypeLabel(header.route.type) ?? 'Kendaraan'} · ` : ''}
                  Detail kendaraan
                </p>
                <DialogTitle className="truncate text-xl font-bold text-brand-900">
                  {header?.label ?? vehicleId}
                </DialogTitle>
                {header && (
                  <div className="mt-1.5 flex flex-wrap items-center gap-2">
                    <StatusBadge status={header.status} />
                    {header.route && <RouteChip route={header.route} className="max-w-[16rem]" />}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup detail"
                className="-mr-2 flex size-11 shrink-0 items-center justify-center rounded-md text-ink-muted hover:bg-surface-alt hover:text-brand-600"
              >
                <TbX aria-hidden className="size-6" />
              </button>
            </div>
          </div>

          {/* Body: mobile = peta di atas lalu info; desktop = info kiri, peta kanan */}
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:overflow-hidden">
            {showMap && (
              <div className="order-1 h-60 shrink-0 md:order-none md:col-start-2 md:row-start-1 md:h-auto md:min-h-[28rem]">
                {isPending ? (
                  <Skeleton className="h-full rounded-none" />
                ) : hasPosition ? (
                  <Suspense fallback={<Skeleton className="h-full rounded-none" />}>
                    <VehicleMap
                      latitude={data.latitude as number}
                      longitude={data.longitude as number}
                      bearing={data.bearing}
                      label={data.label}
                      color={data.route?.color ?? null}
                      stop={data.stop}
                    />
                  </Suspense>
                ) : (
                  <div className="flex h-full flex-col items-center justify-center gap-2 bg-surface-alt p-6 text-center text-sm text-ink-muted">
                    <TbMapPinOff aria-hidden className="size-8" />
                    Lokasi kendaraan tidak tersedia.
                  </div>
                )}
              </div>
            )}

            {/* Di desktop kolom ini bisa di-scroll sendiri → harus bisa difokus keyboard (WCAG 2.1.1) */}
            <div
              tabIndex={0}
              role="region"
              aria-label="Informasi kendaraan"
              className={cn(
                'order-2 p-4 sm:p-5 md:order-none md:col-start-1 md:row-start-1 md:overflow-y-auto',
                !showMap && 'md:col-span-2',
              )}
            >
              {isPending && vehicleId !== null && <DetailSkeleton />}

              {isError && !data && <ErrorState error={error} onRetry={() => void refetch()} />}

              {data && (
                <>
                  <VehicleDetailContent vehicle={data} now={now} />
                  <p className="mt-5 text-xs text-ink-muted">
                    Data diperbarui {formatTime(dataUpdatedAt)} · otomatis selama popup terbuka
                  </p>
                </>
              )}
            </div>
          </div>
        </DialogPanel>
      </div>
    </Dialog>
  )
}

function DetailSkeleton() {
  return (
    <div role="status" aria-label="Memuat detail kendaraan" className="flex flex-col gap-5">
      {Array.from({ length: 3 }, (_, section) => (
        <div key={section} className="flex flex-col gap-3">
          <Skeleton className="h-4 w-32" />
          <div className="grid grid-cols-2 gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-9" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
