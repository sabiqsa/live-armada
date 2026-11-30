import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { CenteredProgress } from './CenteredProgress'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('CenteredProgress', () => {
  it('tidak dirender saat tidak ada yang dimuat', () => {
    render(<CenteredProgress active={false} label="Memuat…" />)
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('menampilkan persentase yang naik, lalu 100% dan hilang saat selesai', () => {
    const { rerender } = render(<CenteredProgress active label="Memuat halaman 2…" />)
    const bar = screen.getByRole('progressbar', { name: 'Memuat halaman 2…' })
    expect(bar).toHaveAttribute('aria-valuenow', '0')

    act(() => vi.advanceTimersByTime(500))
    const mid = Number(bar.getAttribute('aria-valuenow'))
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(90)
    expect(screen.getByText(`${mid}%`)).toBeInTheDocument()

    rerender(<CenteredProgress active={false} label="Memuat halaman 2…" />)
    expect(bar).toHaveAttribute('aria-valuenow', '100')

    act(() => vi.advanceTimersByTime(400))
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
  })

  it('label dibekukan saat selesai (tidak berganti tepat saat data tiba)', () => {
    const { rerender } = render(<CenteredProgress active label="Memuat halaman 2…" />)
    rerender(<CenteredProgress active={false} label="Label lain" />)
    expect(screen.getByRole('progressbar', { name: 'Memuat halaman 2…' })).toBeInTheDocument()
  })
})
