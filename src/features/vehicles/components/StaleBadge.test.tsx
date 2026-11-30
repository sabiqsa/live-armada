import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StaleBadge } from './StaleBadge'

describe('StaleBadge', () => {
  it('teks "Data lama" dengan penjelasan di tooltip', () => {
    render(<StaleBadge />)
    expect(screen.getByText('Data lama')).toHaveAttribute(
      'title',
      'Posisi tidak diperbarui lebih dari 10 menit',
    )
  })
})
