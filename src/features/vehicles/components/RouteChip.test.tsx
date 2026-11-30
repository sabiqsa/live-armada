import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { VehicleRouteSummary } from '../types'
import { RouteChip } from './RouteChip'

const route = (overrides: Partial<VehicleRouteSummary>): VehicleRouteSummary => ({
  id: 'r',
  name: 'Route',
  longName: null,
  color: null,
  textColor: null,
  type: 3,
  ...overrides,
})

describe('RouteChip', () => {
  it('memakai warna resmi rute, nama panjang di tooltip', () => {
    render(
      <RouteChip
        route={route({
          name: '28',
          longName: 'Mattapan - Ruggles',
          color: 'FFC72C',
          textColor: '000000',
        })}
      />,
    )
    const chip = screen.getByText('28')
    expect(chip).toHaveStyle({ background: '#FFC72C', color: '#000000' })
    expect(chip).toHaveAttribute('title', 'Mattapan - Ruggles')
  })

  it('warna teks resmi yang kurang kontras diganti otomatis (Orange Line)', () => {
    render(
      <RouteChip route={route({ name: 'Orange Line', color: 'ED8B00', textColor: 'FFFFFF' })} />,
    )
    expect(screen.getByText('Orange Line')).toHaveStyle({ color: '#000000' })
  })

  it('nama panjang dipotong dengan elipsis (truncate), bisa diubah lewat className', () => {
    const { rerender } = render(<RouteChip route={route({ name: 'Providence/Stoughton Line' })} />)
    expect(screen.getByText('Providence/Stoughton Line')).toHaveClass('truncate', 'inline-block')

    rerender(
      <RouteChip
        route={route({ name: 'Providence/Stoughton Line' })}
        className="whitespace-normal"
      />,
    )
    expect(screen.getByText('Providence/Stoughton Line')).toHaveClass('whitespace-normal')
  })
})
