import { useEffect, useMemo, useRef, useState } from 'react'
import { TbAlertTriangle } from 'react-icons/tb'
import { EmptyState } from '@/components/feedback/EmptyState'
import { ErrorState } from '@/components/feedback/ErrorState'
import { Pagination } from '@/components/ui/Pagination'
import { CenteredProgress } from '@/components/ui/CenteredProgress'
import { LIMIT_OPTIONS, usePaginationParams } from '@/hooks/usePaginationParams'
import { useNow } from '@/hooks/useNow'
import { getErrorMessage } from '@/lib/http/error-messages'
import { formatTime } from '@/utils/format'
import { useVehicles, VEHICLE_REFRESH_MS } from '../hooks/useVehicles'
import { useVehicleTotal } from '../hooks/useVehicleTotal'
import type { Vehicle, VehicleFilters } from '../types'
import { VehicleGrid, VehicleGridSkeleton } from './VehicleGrid'

interface VehicleListProps {
  filters: VehicleFilters
  onSelect?: (vehicle: Vehicle) => void
  /** Ditampilkan di empty state, mis. tombol reset filter */
  emptyAction?: React.ReactNode
}

/** Container: mengurus data + pagination; presentasi diserahkan ke VehicleGrid & Pagination. */
export function VehicleList({ filters, onSelect, emptyAction }: VehicleListProps) {
  const { page, limit, setPage, setLimit } = usePaginationParams()
  const params = useMemo(() => ({ filters, page, limit }), [filters, page, limit])
  const topRef = useRef<HTMLDivElement>(null)
  const now = useNow()

  const query = useVehicles(params)
  const { data, isPending, isError, error, refetch, isPlaceholderData, dataUpdatedAt } = query

  // Params terakhir yang datanya sudah tampil. Dipakai untuk membedakan "pindah halaman"
  // (filter & limit sama) dari "ganti filter / jumlah per halaman" saat data baru dimuat.
  const [settledParams, setSettledParams] = useState(params)
  if (data && !isPlaceholderData && settledParams !== params) setSettledParams(params)
  const { total } = useVehicleTotal({ params, list: isPlaceholderData ? undefined : data })

  // Data live bisa berkurang: jika halaman aktif melebihi jumlah halaman, pindah ke halaman terakhir
  useEffect(() => {
    if (data && !isPlaceholderData && page > data.totalPages) {
      setPage(data.totalPages, { replace: true })
    }
  }, [data, isPlaceholderData, page, setPage])

  const goToPage = (next: number) => {
    setPage(next)
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Gagal total (belum ada data sama sekali)
  if (isError && !data) return <ErrorState error={error} onRetry={() => void refetch()} />

  const isEmpty = data !== undefined && data.items.length === 0
  // Loading pertama (skeleton) dan pindah halaman/filter (data lama diredupkan) memakai
  // kartu progres yang SAMA, jadi transisi ke 100% tetap mulus saat data tiba.
  const isLoadingList = isPending || isPlaceholderData
  const isPageChangeOnly =
    settledParams.filters === filters &&
    settledParams.limit === limit &&
    settledParams.page !== page
  const progressLabel =
    isPending || !isPageChangeOnly ? 'Memuat data kendaraan…' : `Memuat halaman ${page}…`

  return (
    <div ref={topRef} className="flex scroll-mt-20 flex-col gap-4">
      {/* Heading untuk screen reader: menjaga urutan h1 → h2 → h3 (judul card) */}
      <h2 className="sr-only">Hasil kendaraan</h2>

      {data && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
          {/* Saat placeholder (data lama ditampilkan sambil memuat), dataUpdatedAt bernilai 0 */}
          <span aria-live="polite">
            {isPlaceholderData ? (
              <strong className="text-brand-600">{progressLabel}</strong>
            ) : (
              <>
                Terakhir diperbarui{' '}
                <strong className="text-ink">{formatTime(dataUpdatedAt)}</strong> · otomatis tiap{' '}
                {VEHICLE_REFRESH_MS / 1000} detik
              </>
            )}
          </span>
        </div>
      )}

      {/* Refresh latar belakang gagal: data lama tetap tampil + peringatan */}
      {isError && data && (
        <p
          role="alert"
          className="flex items-center gap-2 rounded-md bg-status-incoming-bg px-3 py-2 text-sm text-status-incoming"
        >
          <TbAlertTriangle aria-hidden className="size-4 shrink-0" />
          {getErrorMessage(error).title}. Menampilkan data terakhir yang berhasil dimuat.
        </p>
      )}

      {isEmpty ? (
        <EmptyState
          title="Tidak ada kendaraan"
          description="Tidak ada kendaraan yang beroperasi untuk filter ini saat ini."
          action={emptyAction}
        />
      ) : (
        <div className="relative">
          {data ? (
            <VehicleGrid
              vehicles={data.items}
              now={now}
              isStale={isPlaceholderData}
              onSelect={onSelect}
            />
          ) : (
            <VehicleGridSkeleton count={limit} />
          )}
          <CenteredProgress active={isLoadingList} label={progressLabel} />
        </div>
      )}

      {data && !isEmpty && (
        <Pagination
          page={page}
          totalPages={data.totalPages}
          totalItems={total}
          itemCount={data.items.length}
          limit={limit}
          limitOptions={LIMIT_OPTIONS}
          onPageChange={goToPage}
          onLimitChange={setLimit}
          itemLabel="kendaraan"
          // Cegah klik beruntun selama halaman baru dimuat
          disabled={isPlaceholderData}
        />
      )}
    </div>
  )
}
