import { render, screen } from '@testing-library/react'
import { TbFilterOff } from 'react-icons/tb'
import { describe, expect, it } from 'vitest'
import { EmptyState } from './EmptyState'

describe('EmptyState', () => {
  it('menampilkan judul dan deskripsi sebagai status', () => {
    render(<EmptyState title="Tidak ada kendaraan" description="Coba ubah filter." />)
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('Tidak ada kendaraan')
    expect(status).toHaveTextContent('Coba ubah filter.')
  })

  it('menampilkan aksi jika diberikan', () => {
    render(<EmptyState title="Kosong" icon={TbFilterOff} action={<button>Reset filter</button>} />)
    expect(screen.getByRole('button', { name: 'Reset filter' })).toBeInTheDocument()
  })

  it('deskripsi opsional', () => {
    render(<EmptyState title="Kosong" />)
    expect(screen.getByRole('status').querySelectorAll('p')).toHaveLength(1)
  })
})
