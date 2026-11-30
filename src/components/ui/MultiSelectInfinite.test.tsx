import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { type InfiniteSource, MultiSelectInfinite, type SelectOption } from './MultiSelectInfinite'

// IntersectionObserver palsu: sentinel infinite scroll dianggap langsung terlihat begitu diamati.
// Elemen lain (dipakai floating-ui untuk posisi popup Headless UI) sengaja diabaikan.
beforeEach(() => {
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      private cb: IntersectionObserverCallback
      constructor(cb: IntersectionObserverCallback) {
        this.cb = cb
      }
      observe(target: Element) {
        if (!target.hasAttribute('data-infinite-sentinel')) return
        const rect = target.getBoundingClientRect()
        this.cb(
          [
            {
              target,
              isIntersecting: true,
              intersectionRatio: 1,
              boundingClientRect: rect,
              intersectionRect: rect,
              rootBounds: null,
              time: 0,
            },
          ],
          this as unknown as IntersectionObserver,
        )
      }
      disconnect() {}
      unobserve() {}
      takeRecords() {
        return []
      }
    },
  )
})
afterEach(() => vi.unstubAllGlobals())

const options: SelectOption[] = [
  { value: 'Red', label: 'Red Line', description: 'MRT', color: 'DA291C' },
  { value: 'Orange', label: 'Orange Line', description: 'MRT', color: 'ED8B00' },
  { value: '28', label: '28', description: 'Bus · Mattapan - Ruggles' },
]

const source = (overrides: Partial<InfiniteSource> = {}): InfiniteSource => ({
  isLoading: false,
  isError: false,
  error: null,
  hasNextPage: false,
  isFetchingNextPage: false,
  fetchNextPage: vi.fn(),
  refetch: vi.fn(),
  ...overrides,
})

function Harness(props: { initial?: string[]; src?: InfiniteSource; disabled?: boolean }) {
  const [value, setValue] = useState(props.initial ?? [])
  return (
    <MultiSelectInfinite
      label="Rute"
      noun="rute"
      placeholder="Semua rute"
      value={value}
      onChange={setValue}
      options={options}
      source={props.src ?? source()}
      disabled={props.disabled}
    />
  )
}

const ALL_ROUTES: SelectOption[] = [
  'Red Line',
  'Orange Line',
  'Blue Line',
  'Green Line',
  'Silver Line',
  'Purple Line',
  'Zebra Line',
].map((label) => ({ value: label.split(' ')[0] as string, label }))

/** Meniru useInfiniteQuery: 3 item per halaman, halaman berikutnya datang secara async. */
function PagedHarness({ onFetch }: { onFetch: () => void }) {
  const [value, setValue] = useState<string[]>([])
  const [pages, setPages] = useState(1)
  const [fetching, setFetching] = useState(false)
  const hasNextPage = pages * 3 < ALL_ROUTES.length

  return (
    <MultiSelectInfinite
      label="Rute"
      noun="rute"
      placeholder="Cari rute…"
      value={value}
      onChange={setValue}
      options={ALL_ROUTES.slice(0, pages * 3)}
      source={source({
        hasNextPage,
        isFetchingNextPage: fetching,
        fetchNextPage: () => {
          if (fetching) return
          onFetch()
          setFetching(true)
          setTimeout(() => {
            setPages((p) => p + 1)
            setFetching(false)
          }, 5)
        },
      })}
    />
  )
}

describe('MultiSelectInfinite', () => {
  it('bisa memilih lebih dari satu opsi, ditampilkan sebagai chip', async () => {
    const user = userEvent.setup()
    render(<Harness />)

    await user.click(screen.getByRole('button', { name: 'Buka daftar rute' }))
    await user.click(await screen.findByRole('option', { name: /Red Line/ }))
    await user.click(screen.getByRole('option', { name: /^28/ }))

    const chips = screen.getByRole('list', { name: 'Rute terpilih' })
    expect(chips).toHaveTextContent('Red Line')
    expect(chips).toHaveTextContent('28')
    expect(screen.getByRole('combobox', { name: 'Rute' })).toHaveAttribute(
      'placeholder',
      '2 rute dipilih · cari lagi…',
    )
  })

  it('chip bisa dihapus satu per satu atau semuanya', async () => {
    const user = userEvent.setup()
    render(<Harness initial={['Red', 'Orange', '28']} />)

    await user.click(screen.getByRole('button', { name: 'Hapus rute Orange Line' }))
    expect(screen.queryByRole('button', { name: 'Hapus rute Orange Line' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Hapus semua' }))
    expect(screen.queryByRole('list', { name: 'Rute terpilih' })).not.toBeInTheDocument()
  })

  it('pencarian lokal, lalu kotak cari dikosongkan setelah memilih', async () => {
    const user = userEvent.setup()
    render(<Harness />)
    const input = screen.getByRole('combobox', { name: 'Rute' })

    await user.type(input, 'orange')
    expect(await screen.findAllByRole('option')).toHaveLength(1)
    await user.keyboard('{Enter}')

    expect(input).toHaveValue('')
    expect(screen.getByRole('list', { name: 'Rute terpilih' })).toHaveTextContent('Orange Line')
  })

  it('memuat halaman berikutnya otomatis saat sentinel terlihat', async () => {
    const user = userEvent.setup()
    const fetchNextPage = vi.fn()
    render(<Harness src={source({ hasNextPage: true, fetchNextPage })} />)

    await user.click(screen.getByRole('button', { name: 'Buka daftar rute' }))
    expect(await screen.findByText('Gulir untuk memuat rute lainnya')).toBeInTheDocument()
    expect(fetchNextPage).toHaveBeenCalled()
  })

  it('saat mencari, semua halaman dimuat otomatis lalu dicari (API tidak punya text search)', async () => {
    const user = userEvent.setup()
    const onFetch = vi.fn()
    render(<PagedHarness onFetch={onFetch} />)

    // "Zebra Line" baru ada di halaman ke-3
    await user.type(screen.getByRole('combobox', { name: 'Rute' }), 'zebra')

    expect(await screen.findByRole('option', { name: /Zebra Line/ })).toBeInTheDocument()
    expect(await screen.findByText('1 hasil dari 7 rute')).toBeInTheDocument()
    // Halaman 2 dan 3 masing-masing dimuat tepat sekali
    expect(onFetch).toHaveBeenCalledTimes(2)
  })

  it('error ditampilkan dengan tombol coba lagi yang bisa dijangkau', async () => {
    const user = userEvent.setup()
    const fetchNextPage = vi.fn()
    render(<Harness src={source({ isError: true, error: new Error('x'), fetchNextPage })} />)

    expect(screen.getByRole('alert')).toHaveTextContent('Gagal memuat rute')
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(fetchNextPage).toHaveBeenCalled()
  })

  it('disabled: input tidak bisa dipakai', () => {
    render(<Harness disabled />)
    expect(screen.getByRole('combobox', { name: 'Rute' })).toBeDisabled()
  })
})
