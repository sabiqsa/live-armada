import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from './router'

// Halaman daftar tidak diuji di sini; ganti dengan stub supaya tidak memanggil API
vi.mock('@/pages/VehiclesPage', () => ({
  VehiclesPage: () => <h1>Daftar Kendaraan</h1>,
}))

function renderAt(url: string) {
  const router = createMemoryRouter(routes, { initialEntries: [url] })
  render(
    <QueryClientProvider client={new QueryClient()}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  )
  return router
}

describe('routes', () => {
  it('URL tidak dikenal → halaman 404 berbahasa Indonesia, header tetap tampil', () => {
    renderAt('/kendaraan/abc')

    expect(screen.getByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument()
    expect(screen.getByText('/kendaraan/abc')).toBeInTheDocument()
    expect(screen.getByText('Live Armada')).toBeInTheDocument()
    // Bukan halaman error bawaan React Router
    expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument()
  })

  it('tombol kembali membuka daftar kendaraan', async () => {
    const user = userEvent.setup()
    const router = renderAt('/salah-ketik')

    await user.click(screen.getByRole('link', { name: 'Kembali ke daftar kendaraan' }))

    expect(router.state.location.pathname).toBe('/')
    expect(screen.getByRole('heading', { name: 'Daftar Kendaraan' })).toBeInTheDocument()
  })
})
