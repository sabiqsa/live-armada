import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { VehicleTypeIcon } from './VehicleTypeIcon'

describe('VehicleTypeIcon', () => {
  it.each([
    [0, 'LRT'],
    [1, 'MRT'],
    [3, 'Bus'],
  ] as const)('type %i → ikon berlabel "%s"', (type, label) => {
    render(<VehicleTypeIcon type={type} />)
    expect(screen.getByRole('img', { name: label })).toHaveAttribute('title', label)
  })

  it('tanpa rute → "Kendaraan"', () => {
    render(<VehicleTypeIcon type={null} />)
    expect(screen.getByRole('img', { name: 'Kendaraan' })).toBeInTheDocument()
  })

  it('decorative → disembunyikan dari screen reader (jenis sudah ditulis sebagai teks)', () => {
    const { container } = render(<VehicleTypeIcon type={1} decorative />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true')
  })
})
