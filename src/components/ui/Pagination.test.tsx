import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Pagination } from './Pagination'

const setup = (overrides: Partial<Parameters<typeof Pagination>[0]> = {}) => {
  const props = {
    page: 2,
    totalPages: 4,
    totalItems: 20,
    itemCount: 6,
    limit: 6,
    limitOptions: [6, 12, 24],
    onPageChange: vi.fn(),
    onLimitChange: vi.fn(),
    itemLabel: 'kendaraan',
    ...overrides,
  }
  render(<Pagination {...props} />)
  return props
}

describe('Pagination', () => {
  it('menampilkan rentang data, total, dan posisi halaman', () => {
    setup()
    expect(screen.getByText(/Menampilkan/)).toHaveTextContent('Menampilkan 7–12 dari 20 kendaraan')
    expect(screen.getByText(/Halaman/, { selector: 'p' })).toHaveTextContent('Halaman 2 dari 4')
    expect(screen.getByRole('button', { name: 'Halaman 2' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('tombol navigasi memanggil onPageChange dengan halaman yang benar', async () => {
    const user = userEvent.setup()
    const { onPageChange } = setup()

    await user.click(screen.getByRole('button', { name: 'Halaman pertama' }))
    await user.click(screen.getByRole('button', { name: 'Halaman sebelumnya' }))
    await user.click(screen.getByRole('button', { name: 'Halaman berikutnya' }))
    await user.click(screen.getByRole('button', { name: 'Halaman terakhir' }))
    await user.click(screen.getByRole('button', { name: 'Halaman 3' }))

    expect(vi.mocked(onPageChange).mock.calls.map(([p]) => p)).toEqual([1, 1, 3, 4, 3])
  })

  it('menonaktifkan tombol di batas awal/akhir', () => {
    setup({ page: 1, totalPages: 1, itemCount: 5, totalItems: 5 })
    for (const name of [
      'Halaman pertama',
      'Halaman sebelumnya',
      'Halaman berikutnya',
      'Halaman terakhir',
    ]) {
      expect(screen.getByRole('button', { name })).toBeDisabled()
    }
  })

  it('mengubah jumlah per halaman', async () => {
    const user = userEvent.setup()
    const { onLimitChange } = setup()
    await user.selectOptions(screen.getByLabelText('Per halaman'), '24')
    expect(onLimitChange).toHaveBeenCalledWith(24)
  })

  it('total belum siap → tidak menampilkan angka palsu', () => {
    setup({ totalItems: undefined })
    expect(screen.getByText(/Menampilkan/)).not.toHaveTextContent('20')
  })
})
