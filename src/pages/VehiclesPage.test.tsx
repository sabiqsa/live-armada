/**
 * Test integrasi halaman utama: komponen asli + React Query + router asli,
 * API MBTA diganti MSW (network-level), bukan mock per fungsi.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { delay, http, HttpResponse } from 'msw'
import { useEffect } from 'react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { API } from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import { VehiclesPage } from './VehiclesPage'

vi.mock('@/features/vehicles/components/VehicleMap', () => ({
  default: ({ label }: { label: string }) => <div data-testid="map">Peta {label}</div>,
}))

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

let currentSearch = ''
function LocationProbe() {
  const { search } = useLocation()
  useEffect(() => {
    currentSearch = search
  }, [search])
  return null
}

function renderPage(initialUrl = '/?limit=6') {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: (
          <>
            <VehiclesPage />
            <LocationProbe />
          </>
        ),
      },
    ],
    { initialEntries: [initialUrl] },
  )
  render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return { user: userEvent.setup() }
}

const cardLabels = () => screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)

const rangeText = () => screen.getByText(/Menampilkan/).textContent

describe('VehiclesPage (integrasi)', () => {
  it('skeleton → daftar kendaraan dengan pagination dan total dari links.last', async () => {
    renderPage()

    expect(screen.getByRole('status', { name: 'Memuat data kendaraan' })).toBeInTheDocument()
    // Loading pertama: kartu progres berpersentase di tengah skeleton
    expect(screen.getByRole('progressbar', { name: 'Memuat data kendaraan…' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    )
    expect(await screen.findByRole('heading', { name: 'v01' })).toBeInTheDocument()

    expect(cardLabels()).toEqual(['v01', 'v02', 'v03', 'v04', 'v05', 'v06'])
    await waitFor(() => expect(rangeText()).toBe('Menampilkan 1–6 dari 14 kendaraan'))
    expect(screen.getByText(/Halaman/, { selector: 'p' })).toHaveTextContent('Halaman 1 dari 3')
  })

  it('pindah halaman memperbarui data, rentang, dan URL', async () => {
    const { user } = renderPage()
    await screen.findByRole('heading', { name: 'v01' })

    await user.click(screen.getByRole('button', { name: 'Halaman terakhir' }))

    await waitFor(() => expect(cardLabels()).toEqual(['v13', 'v14']))
    expect(rangeText()).toBe('Menampilkan 13–14 dari 14 kendaraan')
    expect(currentSearch).toContain('page=3')
  })

  it('filter rute: hanya kendaraan rute itu, halaman kembali ke 1', async () => {
    const { user } = renderPage('/?limit=6&page=2')
    await screen.findByRole('heading', { name: 'v07' })

    await user.click(screen.getByRole('button', { name: 'Buka daftar rute' }))
    await user.click(await screen.findByRole('option', { name: /Red Line/ }))
    // Dropdown terbuka = sisa halaman aria-hidden (perilaku modal Headless UI) → tutup dulu
    await user.keyboard('{Escape}')

    await waitFor(() => expect(cardLabels()).toEqual(['v01', 'v02', 'v03', 'v04', 'v05']))
    await waitFor(() => expect(rangeText()).toBe('Menampilkan 1–5 dari 5 kendaraan'))
    expect(currentSearch).toContain('route=Red')
    expect(currentSearch).not.toContain('page=')
  })

  it('label loading: pindah halaman vs ganti filter', async () => {
    // Beri jeda supaya kartu progres sempat diamati
    server.use(
      http.get(`${API}/vehicles`, async () => {
        await delay(150)
      }),
    )
    const { user } = renderPage()
    await screen.findByRole('heading', { name: 'v01' }, { timeout: 3000 })

    await user.click(screen.getByRole('button', { name: 'Halaman berikutnya' }))
    expect(
      await screen.findByRole('progressbar', { name: 'Memuat halaman 2…' }),
    ).toBeInTheDocument()
    await waitFor(() => expect(cardLabels()).toContain('v07'), { timeout: 3000 })

    await user.click(screen.getByRole('button', { name: 'Buka daftar rute' }))
    await user.click(await screen.findByRole('option', { name: /Red Line/ }))
    await user.keyboard('{Escape}')
    // Ganti filter → bukan "Memuat halaman 1…"
    expect(
      await screen.findByRole('progressbar', { name: 'Memuat data kendaraan…' }),
    ).toBeInTheDocument()
  })

  it('dropdown trip nonaktif sampai rute dipilih', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'v01' })
    expect(screen.getByRole('combobox', { name: 'Trip (perjalanan)' })).toBeDisabled()
    expect(screen.getByText(/minimal satu rute dipilih/)).toBeInTheDocument()
  })

  it('filter trip dari URL hanya mengirim filter[trip]', async () => {
    renderPage('/?limit=6&route=28&trip=trip-9')
    expect(await screen.findByRole('heading', { name: 'v09' })).toBeInTheDocument()
    expect(cardLabels()).toEqual(['v09'])
  })

  it('klik card membuka popup detail (URL ?vehicle=), tutup mengembalikan URL', async () => {
    const { user } = renderPage()
    await screen.findByRole('heading', { name: 'v01' })

    await user.click(screen.getByRole('button', { name: 'Lihat detail kendaraan v02' }))

    const dialog = await screen.findByRole('dialog')
    expect(currentSearch).toContain('vehicle=veh-2')
    expect(await within(dialog).findByText('Alewife')).toBeInTheDocument()
    expect(await within(dialog).findByTestId('map')).toHaveTextContent('Peta v02')

    await user.click(within(dialog).getByRole('button', { name: 'Tutup detail' }))
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(currentSearch).not.toContain('vehicle=')
  })

  it('error server → pesan yang mudah dipahami + coba lagi berhasil', async () => {
    let fail = true
    server.use(
      http.get(`${API}/vehicles`, () =>
        fail ? HttpResponse.json({ errors: [] }, { status: 503 }) : undefined,
      ),
    )
    const { user } = renderPage()

    expect(await screen.findByText('Server sedang bermasalah')).toBeInTheDocument()

    fail = false
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(await screen.findByRole('heading', { name: 'v01' })).toBeInTheDocument()
  })

  it('filter tanpa hasil → empty state dengan tombol reset', async () => {
    server.use(http.get(`${API}/vehicles`, () => HttpResponse.json({ data: [], links: {} })))
    renderPage('/?route=Red')

    expect(await screen.findByText('Tidak ada kendaraan')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset filter' })).toBeInTheDocument()
  })
})
