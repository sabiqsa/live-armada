import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { StatusBadge } from './StatusBadge'

describe('StatusBadge', () => {
  it.each([
    ['IN_TRANSIT_TO', 'Dalam perjalanan'],
    ['INCOMING_AT', 'Segera tiba'],
    ['STOPPED_AT', 'Berhenti'],
  ] as const)('%s → "%s", nilai API di tooltip', (status, label) => {
    render(<StatusBadge status={status} />)
    const badge = screen.getByText(label)
    expect(badge).toHaveAttribute('title', `Status API: ${status}`)
    expect(badge).toHaveAttribute('data-status', status)
    // Ikon ikut tampil (status tidak hanya dibedakan warna)
    expect(badge.querySelector('svg')).toBeInTheDocument()
  })

  it('status kosong → "Tidak diketahui"', () => {
    render(<StatusBadge status={null} />)
    expect(screen.getByText('Tidak diketahui')).toHaveAttribute(
      'title',
      'Status tidak dikirim oleh API',
    )
  })
})
