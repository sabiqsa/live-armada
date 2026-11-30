import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import type { VehicleFilters } from '@/features/vehicles/types'
import { server } from '@/test/msw/server'
import { VehicleFilterBar } from './VehicleFilterBar'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

function renderBar(filters: VehicleFilters) {
  const onChange = vi.fn()
  const onClear = vi.fn()
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <VehicleFilterBar filters={filters} onChange={onChange} onClear={onClear} />
    </QueryClientProvider>,
  )
  return { onChange, onClear, user: userEvent.setup() }
}

describe('VehicleFilterBar', () => {
  it('trip nonaktif sampai rute dipilih', () => {
    renderBar({ routeIds: [], tripIds: [] })
    expect(screen.getByRole('combobox', { name: 'Trip (perjalanan)' })).toBeDisabled()
    expect(screen.getByText(/minimal satu rute dipilih/)).toBeInTheDocument()
  })

  it('memilih rute memanggil onChange', async () => {
    const { onChange, user } = renderBar({ routeIds: [], tripIds: [] })
    await user.click(screen.getByRole('button', { name: 'Buka daftar rute' }))
    await user.click(await screen.findByRole('option', { name: /Red Line/ }))
    expect(onChange).toHaveBeenCalledWith({ routeIds: ['Red'], tripIds: [] })
  })

  it('opsi trip: tujuan, jam berangkat, nomor, rute, dan arah', async () => {
    const { user } = renderBar({ routeIds: ['Red'], tripIds: [] })
    await user.click(screen.getByRole('button', { name: 'Buka daftar trip' }))
    const option = await screen.findByRole('option', { name: /Trip trip-1 / })
    expect(option).toHaveTextContent('Tujuan: Alewife')
    expect(option).toHaveTextContent('Berangkat 05.01 · Trip trip-1 · Red Line · arah North')
  })

  it('menghapus rute ikut membuang trip milik rute itu', async () => {
    const { onChange, user } = renderBar({ routeIds: ['Red', '28'], tripIds: ['trip-1', 'trip-9'] })
    // Muat daftar trip dulu supaya pemetaan trip → rute diketahui
    await user.click(screen.getByRole('button', { name: 'Buka daftar trip' }))
    await screen.findByRole('option', { name: /Trip trip-9 / })
    await user.keyboard('{Escape}')

    await user.click(screen.getByRole('button', { name: 'Hapus rute Red Line' }))
    expect(onChange).toHaveBeenLastCalledWith({ routeIds: ['28'], tripIds: ['trip-9'] })
  })

  it('tombol reset tampil saat ada filter aktif', async () => {
    const { onClear, user } = renderBar({ routeIds: ['Red'], tripIds: [] })
    await user.click(screen.getByRole('button', { name: 'Reset semua filter' }))
    expect(onClear).toHaveBeenCalled()
  })

  it('mobile: panel filter bisa dibuka-tutup dengan jumlah filter aktif', async () => {
    const { user } = renderBar({ routeIds: ['Red'], tripIds: [] })
    const toggle = screen.getByRole('button', { name: 'Filter (1)' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    await user.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })
})
