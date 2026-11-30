import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { VehicleDetailModal } from './VehicleDetailModal'

// Peta (Leaflet) tidak diuji di jsdom: diganti stub ringan
vi.mock('./VehicleMap', () => ({
  default: ({ label }: { label: string }) => <div data-testid="map">Peta {label}</div>,
}))

const detailResponse = {
  data: {
    type: 'vehicle',
    id: 'v1',
    attributes: {
      label: '1544',
      current_status: 'STOPPED_AT',
      latitude: 42.3,
      longitude: -71.1,
      updated_at: '2026-11-30T01:06:18-05:00',
      bearing: 30,
      speed: null,
      revenue: 'REVENUE',
    },
    relationships: {
      route: { data: { type: 'route', id: 'Orange' } },
      trip: { data: null },
      stop: { data: { type: 'stop', id: 's1' } },
    },
  },
  included: [
    {
      type: 'route',
      id: 'Orange',
      attributes: { short_name: '', long_name: 'Orange Line', color: 'ED8B00', type: 1 },
    },
    { type: 'stop', id: 's1', attributes: { name: 'Forest Hills', platform_name: 'Track 2' } },
  ],
}

function renderModal(vehicleId: string | null, onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <VehicleDetailModal vehicleId={vehicleId} onClose={onClose} />
    </QueryClientProvider>,
  )
  return { onClose }
}

afterEach(() => vi.unstubAllGlobals())

describe('VehicleDetailModal', () => {
  it('tidak merender apa pun saat tidak ada kendaraan terpilih', () => {
    renderModal(null)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('loading → menampilkan detail lengkap + peta', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(detailResponse)),
    )
    renderModal('v1')

    expect(await screen.findByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('status', { name: 'Memuat detail kendaraan' })).toBeInTheDocument()

    expect(await screen.findByText('Forest Hills · Track 2')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: '1544' })).toBeInTheDocument()
    expect(screen.getByText('30° (Timur Laut)')).toBeInTheDocument()
    expect(screen.getByText(/Tidak ada trip aktif/)).toBeInTheDocument()
    expect(await screen.findByTestId('map')).toHaveTextContent('Peta 1544')
  })

  it('error 404 → pesan ramah, kolom peta disembunyikan', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ errors: [{ code: 'not_found' }] }, { status: 404 })),
    )
    renderModal('tidak-ada')

    expect(await screen.findByText('Data tidak ditemukan')).toBeInTheDocument()
    expect(screen.queryByText('Lokasi kendaraan tidak tersedia.')).not.toBeInTheDocument()
  })

  it('tombol tutup memanggil onClose', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json(detailResponse)),
    )
    const user = userEvent.setup()
    const { onClose } = renderModal('v1')

    await user.click(await screen.findByRole('button', { name: 'Tutup detail' }))
    expect(onClose).toHaveBeenCalled()
  })
})
