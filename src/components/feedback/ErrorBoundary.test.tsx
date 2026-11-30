import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ErrorBoundary } from './ErrorBoundary'

let shouldThrow = true
function Bomb() {
  if (shouldThrow) throw new Error('render gagal')
  return <p>Konten normal</p>
}

// React & ErrorBoundary menulis error ke console; disenyapkan supaya output test bersih
beforeEach(() => {
  shouldThrow = true
  vi.spyOn(console, 'error').mockImplementation(() => {})
})
afterEach(() => vi.restoreAllMocks())

describe('ErrorBoundary', () => {
  it('menampilkan anak seperti biasa jika tidak ada error', () => {
    function Ok() {
      const [text] = useState('Aman')
      return <p>{text}</p>
    }
    render(
      <ErrorBoundary>
        <Ok />
      </ErrorBoundary>,
    )
    expect(screen.getByText('Aman')).toBeInTheDocument()
  })

  it('error saat render → pesan ramah, "Coba lagi" merender ulang anak', async () => {
    const user = userEvent.setup()
    render(
      <ErrorBoundary>
        <Bomb />
      </ErrorBoundary>,
    )

    expect(screen.getByRole('alert')).toHaveTextContent('Terjadi kesalahan')

    shouldThrow = false
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(screen.getByText('Konten normal')).toBeInTheDocument()
  })
})
