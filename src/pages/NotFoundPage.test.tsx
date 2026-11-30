import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { NotFoundPage } from './NotFoundPage'

describe('NotFoundPage', () => {
  it('menyebut alamat yang salah dan menautkan kembali ke daftar', () => {
    render(
      <MemoryRouter initialEntries={['/kendaraan/abc']}>
        <NotFoundPage />
      </MemoryRouter>,
    )
    expect(
      screen.getByRole('heading', { name: 'Halaman tidak ditemukan', level: 1 }),
    ).toBeInTheDocument()
    expect(screen.getByText('/kendaraan/abc')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Kembali ke daftar kendaraan' })).toHaveAttribute(
      'href',
      '/',
    )
  })
})
