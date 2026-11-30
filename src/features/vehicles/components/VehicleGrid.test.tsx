import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Vehicle } from '../types'
import { VehicleGrid, VehicleGridSkeleton } from './VehicleGrid'

const vehicle = (id: string, label: string): Vehicle => ({
  id,
  label,
  status: 'STOPPED_AT',
  latitude: 42.3,
  longitude: -71.1,
  updatedAt: new Date().toISOString(),
  routeId: null,
  tripId: null,
  stopId: null,
  route: null,
})

describe('VehicleGrid', () => {
  it('satu item list per kendaraan', () => {
    render(<VehicleGrid vehicles={[vehicle('a', '1201'), vehicle('b', '1202')]} now={Date.now()} />)
    expect(screen.getAllByRole('listitem')).toHaveLength(2)
    expect(screen.getByRole('heading', { name: '1202' })).toBeInTheDocument()
  })

  it('isStale → ditandai sibuk dan diredupkan', () => {
    render(<VehicleGrid vehicles={[vehicle('a', '1201')]} now={Date.now()} isStale />)
    const list = screen.getByRole('list')
    expect(list).toHaveAttribute('aria-busy', 'true')
    expect(list).toHaveClass('opacity-60')
  })
})

describe('VehicleGridSkeleton', () => {
  it('jumlah placeholder = jumlah per halaman, dengan label loading', () => {
    render(<VehicleGridSkeleton count={6} />)
    expect(screen.getByRole('status', { name: 'Memuat data kendaraan' })).toBeInTheDocument()
    expect(screen.getAllByRole('listitem')).toHaveLength(6)
  })
})
