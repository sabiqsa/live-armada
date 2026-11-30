import {
  Combobox,
  ComboboxButton,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  Description,
  Field,
  Label,
} from '@headlessui/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { TbAlertTriangle, TbCheck, TbSearch, TbSelector, TbX } from 'react-icons/tb'
import { Skeleton } from '@/components/ui/Skeleton'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver'
import { getErrorMessage } from '@/lib/http/error-messages'
import { cn } from '@/utils/cn'

export interface SelectOption {
  value: string
  label: string
  description?: string
  /** Hex tanpa '#', untuk swatch warna (mis. warna rute) */
  color?: string | null
}

export interface InfiniteSource {
  isLoading: boolean
  isError: boolean
  error: unknown
  hasNextPage: boolean
  isFetchingNextPage: boolean
  fetchNextPage: () => void
  refetch: () => void
}

interface MultiSelectInfiniteProps {
  label: string
  /** Kata benda untuk teks, mis. "rute" → "2 rute dipilih" */
  noun: string
  placeholder: string
  value: string[]
  onChange: (value: string[]) => void
  options: SelectOption[]
  source: InfiniteSource
  disabled?: boolean
  hint?: string
  /** Label untuk nilai terpilih yang belum ada di halaman yang sudah dimuat (mis. dari URL) */
  fallbackLabel?: (value: string) => string
}

/**
 * Dropdown multi-select dengan infinite scroll.
 * - Headless UI Combobox: keyboard, ARIA, dan focus management sudah benar.
 * - Tanpa pencarian: halaman berikutnya dimuat saat sentinel di bawah list terlihat (IntersectionObserver).
 * - Dengan pencarian: API MBTA tidak punya text search (hanya filter ID persis), jadi setelah user
 *   berhenti mengetik, SEMUA halaman sisanya dimuat berurutan lalu dicari di client.
 *   Hasil di-cache React Query, jadi pencarian berikutnya tidak memicu request lagi.
 */
export function MultiSelectInfinite({
  label,
  noun,
  placeholder,
  value,
  onChange,
  options,
  source,
  disabled = false,
  hint,
  fallbackLabel = (v) => v,
}: MultiSelectInfiniteProps) {
  const [query, setQuery] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  const { isLoading, isError, error, hasNextPage, isFetchingNextPage, fetchNextPage, refetch } =
    source
  const trimmedQuery = query.trim()
  const isSearching = trimmedQuery.length > 0
  // Pemuatan semua halaman baru dimulai setelah user berhenti mengetik (bukan per huruf)
  const debouncedQuery = useDebouncedValue(trimmedQuery, 300)
  const shouldLoadAll = isSearching && debouncedQuery === trimmedQuery

  const optionsByValue = useMemo(() => new Map(options.map((o) => [o.value, o])), [options])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter((o) =>
      [o.label, o.description, o.value].some((text) => text?.toLowerCase().includes(q)),
    )
  }, [options, query])

  const sentinelRef = useIntersectionObserver<HTMLDivElement>(fetchNextPage, {
    enabled: hasNextPage && !isFetchingNextPage && !isError && !isSearching,
  })

  // Sedang mencari: muat halaman sisanya satu per satu sampai habis. Berhenti sendiri saat
  // error (mis. 429), karena `isError` menghentikan rantai ini.
  useEffect(() => {
    if (shouldLoadAll && hasNextPage && !isFetchingNextPage && !isError) fetchNextPage()
  }, [shouldLoadAll, hasNextPage, isFetchingNextPage, isError, fetchNextPage])

  const labelOf = (v: string) => optionsByValue.get(v)?.label ?? fallbackLabel(v)
  const remove = (v: string) => onChange(value.filter((item) => item !== v))

  const clearSearch = () => {
    setQuery('')
    if (inputRef.current) inputRef.current.value = ''
  }

  const handleChange = (next: string[]) => {
    onChange(next)
    clearSearch() // setelah memilih, kotak cari kosong lagi untuk pencarian berikutnya
  }

  return (
    <Field disabled={disabled} className="flex min-w-0 flex-col gap-1.5">
      <Label className="text-sm font-bold text-ink data-disabled:text-ink-muted">{label}</Label>

      <Combobox multiple value={value} onChange={handleChange} onClose={clearSearch}>
        <div className="relative">
          <TbSearch
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-muted"
          />
          <ComboboxInput
            ref={inputRef}
            aria-label={label}
            placeholder={
              value.length > 0 ? `${value.length} ${noun} dipilih · cari lagi…` : placeholder
            }
            onChange={(e) => setQuery(e.target.value)}
            className="min-h-11 w-full rounded-md border border-line bg-card py-2 pr-10 pl-9 text-sm text-ink placeholder:text-ink-muted hover:border-brand-600 data-disabled:cursor-not-allowed data-disabled:bg-surface data-disabled:hover:border-line sm:min-h-10"
          />
          <ComboboxButton
            aria-label={`Buka daftar ${noun}`}
            className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-ink-muted data-disabled:cursor-not-allowed"
          >
            <TbSelector aria-hidden className="size-5" />
          </ComboboxButton>
        </div>

        <ComboboxOptions
          anchor="bottom start"
          className="scroll-thin z-50 w-(--input-width) overflow-y-auto rounded-md border border-line bg-card p-1 shadow-lg [--anchor-gap:4px] [--anchor-max-height:18rem] empty:invisible"
        >
          {isLoading && (
            <div className="space-y-2 p-2" aria-label={`Memuat daftar ${noun}`}>
              {Array.from({ length: 5 }, (_, i) => (
                <Skeleton key={i} className="h-8" />
              ))}
            </div>
          )}

          {!isLoading && filtered.length === 0 && !hasNextPage && !isFetchingNextPage && (
            <p className="px-3 py-4 text-center text-sm text-ink-muted">
              {isSearching
                ? `Tidak ada ${noun} yang cocok dengan "${trimmedQuery}"`
                : `Tidak ada ${noun}`}
            </p>
          )}

          {filtered.map((option) => (
            <ComboboxOption
              key={option.value}
              value={option.value}
              className="group flex cursor-pointer items-start gap-2.5 rounded px-2 py-2 select-none data-focus:bg-surface-alt"
            >
              <span className="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded border border-line group-data-selected:border-brand-600 group-data-selected:bg-brand-600">
                <TbCheck
                  aria-hidden
                  className="invisible size-3 text-white group-data-selected:visible"
                />
              </span>
              {option.color && (
                <span
                  aria-hidden
                  className="mt-1 size-3 shrink-0 rounded-full ring-1 ring-black/10"
                  style={{ background: `#${option.color}` }}
                />
              )}
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold text-ink">{option.label}</span>
                {option.description && (
                  <span className="block truncate text-xs text-ink-muted">
                    {option.description}
                  </span>
                )}
              </span>
            </ComboboxOption>
          ))}

          {/* Tidak mencari: sentinel infinite scroll (otomatis saat terlihat) */}
          {hasNextPage && !isLoading && !isSearching && (
            <div
              ref={sentinelRef}
              data-infinite-sentinel
              className="flex h-9 items-center justify-center text-xs text-ink-muted"
            >
              {isFetchingNextPage
                ? `Memuat ${noun} lainnya…`
                : `Gulir untuk memuat ${noun} lainnya`}
            </div>
          )}

          {/* Sedang mencari: status pencarian ke semua halaman */}
          {isSearching && !isLoading && (
            <p
              role="status"
              className="border-t border-line px-3 py-2 text-center text-xs text-ink-muted"
            >
              {hasNextPage || isFetchingNextPage
                ? `Mencari di semua ${noun}… (${options.length} dimuat)`
                : `${filtered.length} hasil dari ${options.length} ${noun}`}
            </p>
          )}
        </ComboboxOptions>
      </Combobox>

      {hint && <Description className="text-xs text-ink-muted">{hint}</Description>}

      {/* Error ditampilkan di luar popup supaya tombol "Coba lagi" bisa dijangkau keyboard */}
      {isError && (
        <p role="alert" className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-danger">
          <TbAlertTriangle aria-hidden className="size-4 shrink-0" />
          Gagal memuat {noun}: {getErrorMessage(error).title}.
          <button
            type="button"
            onClick={() => (options.length > 0 ? fetchNextPage() : refetch())}
            className="font-bold underline underline-offset-2"
          >
            Coba lagi
          </button>
        </p>
      )}

      {value.length > 0 && (
        <ul aria-label={`${label} terpilih`} className="flex flex-wrap gap-1.5">
          {value.map((v) => {
            const color = optionsByValue.get(v)?.color
            return (
              <li key={v}>
                <button
                  type="button"
                  onClick={() => remove(v)}
                  aria-label={`Hapus ${noun} ${labelOf(v)}`}
                  className="inline-flex min-h-8 max-w-[14rem] items-center gap-1.5 rounded-full bg-brand-100 py-1 pr-2 pl-2.5 text-xs font-bold text-brand-900 hover:bg-brand-600 hover:text-white"
                >
                  {color && (
                    <span
                      aria-hidden
                      className="size-2 shrink-0 rounded-full"
                      style={{ background: `#${color}` }}
                    />
                  )}
                  <span className="truncate">{labelOf(v)}</span>
                  <TbX aria-hidden className="size-3.5 shrink-0" />
                </button>
              </li>
            )
          })}
          {value.length > 1 && (
            <li>
              <button
                type="button"
                onClick={() => onChange([])}
                className={cn(
                  'min-h-8 px-2 text-xs font-bold text-brand-600 underline-offset-2 hover:underline',
                )}
              >
                Hapus semua
              </button>
            </li>
          )}
        </ul>
      )}
    </Field>
  )
}
