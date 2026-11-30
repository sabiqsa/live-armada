import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ProgressBar } from './ProgressBar'

describe('ProgressBar', () => {
  it('aktif → terlihat oleh teknologi bantu, dengan label', () => {
    render(<ProgressBar active label="Memuat detail" />)
    const bar = screen.getByRole('progressbar', { name: 'Memuat detail' })
    expect(bar).toHaveAttribute('data-visible', 'true')
    expect(bar).toHaveAttribute('aria-hidden', 'false')
  })

  it('tidak aktif → disembunyikan dari teknologi bantu', () => {
    render(<ProgressBar active={false} />)
    const bar = screen.getByRole('progressbar', { hidden: true })
    expect(bar).toHaveAttribute('data-visible', 'false')
    expect(bar).toHaveAttribute('aria-hidden', 'true')
  })
})
