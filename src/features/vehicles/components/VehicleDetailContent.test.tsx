import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { VehicleDetail } from '../types'
import { VehicleDetailContent } from './VehicleDetailContent'

const now = Date.parse('2026-11-30T10:00:00Z')

const detail = (overrides: Partial<VehicleDetail> = {}): VehicleDetail => ({
  id: 'G-10028',
  label: '3701-3830',
  status: 'INCOMING_AT',
  latitude: 42.37604,
  longitude: -71.08343,
  updatedAt: '2026-11-30T09:59:30Z',
  routeId: 'Green-E',
  tripId: 't1',
  stopId: 's1',
  route: {
    id: 'Green-E',
    name: 'E',
    longName: 'Green Line E',
    color: '00843D',
    textColor: 'FFFFFF',
    type: 0,
  },
  bearing: 145,
  speed: 10,
  directionId: 0,
  currentStopSequence: 9,
  occupancyStatus: 'FEW_SEATS_AVAILABLE',
  revenue: 'REVENUE',
  carriages: [{ label: '3701', occupancyStatus: null, occupancyPercentage: 20 }],
  direction: { name: 'West', destination: 'Heath Street' },
  routeDescription: 'Rapid Transit',
  trip: { id: 't1', headsign: 'Heath Street', name: null },
  stop: {
    id: 's1',
    name: 'Lechmere',
    platformName: 'Copley & West',
    latitude: 42.37,
    longitude: -71.07,
  },
  ...overrides,
})

describe('VehicleDetailContent', () => {
  it('menampilkan status + halte, posisi, rute, trip, dan info lain', () => {
    render(<VehicleDetailContent vehicle={detail()} now={now} />)

    expect(screen.getByText('Lechmere · Copley & West')).toBeInTheDocument()
    expect(screen.getByText('Segera tiba di', { exact: false })).toBeInTheDocument()
    expect(screen.getByText('42.37604')).toBeInTheDocument()
    expect(screen.getByText('145° (Tenggara)')).toBeInTheDocument()
    expect(screen.getByText('36 km/jam')).toBeInTheDocument()
    expect(screen.getByText('LRT')).toBeInTheDocument()
    expect(screen.getByText('Green Line E')).toBeInTheDocument()
    expect(screen.getByText('West → Heath Street')).toBeInTheDocument()
    expect(screen.getByText('Sedikit kursi kosong')).toBeInTheDocument()
    expect(screen.getByText('Melayani penumpang')).toBeInTheDocument()
    expect(screen.getByText(/terisi 20%/)).toBeInTheDocument()
    expect(screen.queryByText('Data lama')).not.toBeInTheDocument()
  })

  it('tanpa trip → penjelasan, bukan kolom kosong', () => {
    render(<VehicleDetailContent vehicle={detail({ trip: null })} now={now} />)
    expect(screen.getByText(/Tidak ada trip aktif/)).toBeInTheDocument()
  })

  it('update lebih dari 10 menit → badge "Data lama"', () => {
    render(
      <VehicleDetailContent vehicle={detail({ updatedAt: '2026-11-30T09:30:00Z' })} now={now} />,
    )
    expect(screen.getByText('Data lama')).toBeInTheDocument()
  })
})
