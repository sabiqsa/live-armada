import { useId } from 'react'
import type { IconType } from 'react-icons'
import {
  TbChevronDown,
  TbChevronLeft,
  TbChevronRight,
  TbChevronsLeft,
  TbChevronsRight,
} from 'react-icons/tb'
import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils/cn'
import { formatNumber } from '@/utils/format'
import { getItemRange, getPageItems } from '@/utils/pagination'

interface PaginationProps {
  page: number
  totalPages: number
  /** undefined saat total masih dihitung */
  totalItems: number | undefined
  /** Jumlah item di halaman aktif */
  itemCount: number
  limit: number
  limitOptions: readonly number[]
  onPageChange: (page: number) => void
  onLimitChange: (limit: number) => void
  itemLabel?: string
  disabled?: boolean
}

export function Pagination({
  page,
  totalPages,
  totalItems,
  itemCount,
  limit,
  limitOptions,
  onPageChange,
  onLimitChange,
  itemLabel = 'data',
  disabled = false,
}: PaginationProps) {
  const limitId = useId()
  const { start, end } = getItemRange(page, limit, itemCount)
  const isFirst = page <= 1
  const isLast = page >= totalPages

  return (
    <nav
      aria-label="Navigasi halaman"
      className="flex flex-col gap-3 rounded-card border border-line bg-card p-3 sm:p-4"
    >
      {/* Baris 1: info rentang + jumlah per halaman */}
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
        <p aria-live="polite" className="text-ink-muted">
          Menampilkan{' '}
          <strong className="text-ink tabular-nums">
            {start}–{end}
          </strong>{' '}
          dari{' '}
          {totalItems === undefined ? (
            <Skeleton className="inline-block h-4 w-8 align-middle" />
          ) : (
            <strong className="text-ink tabular-nums">{formatNumber(totalItems)}</strong>
          )}{' '}
          {itemLabel}
        </p>

        <div className="flex items-center gap-2">
          <label htmlFor={limitId} className="text-ink-muted">
            Per halaman
          </label>
          {/* Panah bawaan browser diganti ikon sendiri supaya jarak kiri-kanan simetris
              dan tampilannya sama di semua browser */}
          <div className="relative">
            <select
              id={limitId}
              value={limit}
              disabled={disabled}
              onChange={(e) => onLimitChange(Number(e.target.value))}
              className="min-h-11 w-[4.25rem] appearance-none rounded-md border border-line bg-card py-0 pr-8 pl-3 text-sm font-bold text-ink tabular-nums hover:border-brand-600 disabled:cursor-not-allowed disabled:text-ink-muted sm:min-h-9"
            >
              {limitOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
            <TbChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-ink-muted"
            />
          </div>
        </div>
      </div>

      {/* Baris 2: posisi halaman + tombol navigasi */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3">
        <p className="hidden text-sm text-ink-muted sm:block">
          Halaman <strong className="text-ink tabular-nums">{page}</strong> dari{' '}
          <strong className="text-ink tabular-nums">{totalPages}</strong>
        </p>

        <div className="flex w-full items-center justify-between gap-1 sm:w-auto sm:justify-end">
          <NavButton
            icon={TbChevronsLeft}
            label="Halaman pertama"
            disabled={disabled || isFirst}
            onClick={() => onPageChange(1)}
          />
          <NavButton
            icon={TbChevronLeft}
            label="Halaman sebelumnya"
            disabled={disabled || isFirst}
            onClick={() => onPageChange(page - 1)}
          />

          {/* Mobile: ringkas "2 / 8" */}
          <span className="px-2 text-sm font-bold text-ink tabular-nums md:hidden" aria-hidden>
            {page} / {totalPages}
          </span>

          {/* md ke atas: nomor halaman lengkap dengan ellipsis */}
          <ul className="hidden items-center gap-1 md:flex">
            {getPageItems(page, totalPages).map((item) =>
              typeof item === 'number' ? (
                <li key={item}>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => onPageChange(item)}
                    aria-current={item === page ? 'page' : undefined}
                    aria-label={`Halaman ${item}`}
                    className={cn(
                      'min-h-9 min-w-9 rounded-md px-2 text-sm font-bold tabular-nums transition-colors',
                      item === page
                        ? 'bg-brand-600 text-white'
                        : 'text-ink hover:bg-surface-alt hover:text-brand-600',
                    )}
                  >
                    {item}
                  </button>
                </li>
              ) : (
                <li key={item} aria-hidden className="px-1 text-ink-muted">
                  …
                </li>
              ),
            )}
          </ul>

          <NavButton
            icon={TbChevronRight}
            label="Halaman berikutnya"
            disabled={disabled || isLast}
            onClick={() => onPageChange(page + 1)}
          />
          <NavButton
            icon={TbChevronsRight}
            label="Halaman terakhir"
            disabled={disabled || isLast}
            onClick={() => onPageChange(totalPages)}
          />
        </div>
      </div>
    </nav>
  )
}

interface NavButtonProps {
  icon: IconType
  label: string
  disabled: boolean
  onClick: () => void
}

function NavButton({ icon: Icon, label, disabled, onClick }: NavButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="inline-flex size-11 items-center justify-center rounded-md text-brand-600 transition-colors hover:bg-surface-alt disabled:cursor-not-allowed disabled:text-line disabled:hover:bg-transparent sm:size-9"
    >
      <Icon aria-hidden className="size-5" />
    </button>
  )
}
