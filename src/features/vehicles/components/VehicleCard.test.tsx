import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { Vehicle } from '../types'
import { VehicleCard } from './VehicleCard'

const vehicle: Vehicle = {
  id: 'y1201',
  label: '1201',
  status: 'STOPPED_AT',
  latitude: 42.272912,
  longitude: -71.093514,
  updatedAt: '2026-11-30T06:59:30Z',
  routeId: '28',
  tripId: 't1',
  stopId: null,
  route: {
    id: '28',
    name: '28',
    longName: 'Mattapan - Ruggles',
    color: 'FFC72C',
    textColor: '000000',
    type: 3,
  },
}
const now = Date.parse('2026-11-30T07:00:00Z')

describe('VehicleCard', () => {
  it('menampilkan label, status, koordinat, dan waktu update', () => {
    render(<VehicleCard vehicle={vehicle} now={now} />)
    expect(screen.getByRole('heading', { name: '1201' })).toBeInTheDocument()
    // route type 3 = bus → jenis kendaraan tampil sebagai teks (ikon dekoratif)
    expect(screen.getByText('Bus')).toBeInTheDocument()
    expect(screen.getByText('Berhenti')).toBeInTheDocument()
    // Nilai asli API tidak tampil sebagai teks, tapi tersedia di tooltip badge
    expect(screen.queryByText('STOPPED_AT')).not.toBeInTheDocument()
    expect(screen.getByText('Berhenti')).toHaveAttribute('title', 'Status API: STOPPED_AT')
    expect(screen.getByText('42.27291')).toBeInTheDocument()
    expect(screen.getByText('-71.09351')).toBeInTheDocument()
    expect(screen.getByText(/30 detik/)).toHaveAttribute('datetime', vehicle.updatedAt)
    expect(screen.getByText('28')).toHaveAttribute('title', 'Mattapan - Ruggles')
  })

  it('tanpa onSelect → tidak ada tombol', () => {
    render(<VehicleCard vehicle={vehicle} now={now} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('dengan onSelect → bisa diklik/diaktifkan keyboard', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<VehicleCard vehicle={vehicle} now={now} onSelect={onSelect} />)

    await user.tab()
    expect(screen.getByRole('button', { name: 'Lihat detail kendaraan 1201' })).toHaveFocus()
    await user.keyboard('{Enter}')
    expect(onSelect).toHaveBeenCalledWith(vehicle)
  })
})
