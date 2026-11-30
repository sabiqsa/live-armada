import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { API } from '@/test/msw/handlers'
import { server } from '@/test/msw/server'
import type { VehicleFilters } from '../types'
import { VehicleList } from './VehicleList'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

const NO_FILTERS: VehicleFilters = { routeIds: [], tripIds: [] }

function renderList(url = '/?limit=6', filters = NO_FILTERS) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const router = createMemoryRouter(
    [
      {
        path: '/',
        element: <VehicleList filters={filters} emptyAction={<button>Reset filter</button>} />,
      },
    ],
    { initialEntries: [url] },
  )
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
}

describe('VehicleList', () => {
  it('skeleton + progres → grid + pagination dengan total', async () => {
    renderList()
    expect(screen.getByRole('status', { name: 'Memuat data kendaraan' })).toBeInTheDocument()

    expect(await screen.findByRole('heading', { name: 'v01' })).toBeInTheDocument()
    await waitFor(() =>
      expect(screen.getByText(/Menampilkan/)).toHaveTextContent(
        'Menampilkan 1–6 dari 14 kendaraan',
      ),
    )
    expect(screen.getByText(/Terakhir diperbarui/)).toBeInTheDocument()
  })

  it('filter tanpa hasil → empty state dengan aksi', async () => {
    server.use(http.get(`${API}/vehicles`, () => HttpResponse.json({ data: [], links: {} })))
    renderList('/', { routeIds: ['Red'], tripIds: [] })

    expect(await screen.findByText('Tidak ada kendaraan')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reset filter' })).toBeInTheDocument()
    expect(screen.queryByRole('navigation', { name: 'Navigasi halaman' })).not.toBeInTheDocument()
  })

  it('gagal memuat → pesan error yang mudah dipahami', async () => {
    server.use(http.get(`${API}/vehicles`, () => HttpResponse.json({}, { status: 503 })))
    renderList()
    expect(await screen.findByText('Server sedang bermasalah')).toBeInTheDocument()
  })
})
