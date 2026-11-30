import { describe, expect, it } from 'vitest'
import { getItemRange, getPageItems } from './pagination'

describe('getPageItems', () => {
  it('menampilkan semua nomor jika halaman sedikit', () => {
    expect(getPageItems(1, 1)).toEqual([1])
    expect(getPageItems(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('ellipsis di kanan saat dekat awal', () => {
    expect(getPageItems(1, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10])
    expect(getPageItems(4, 10)).toEqual([1, 2, 3, 4, 5, 'end-ellipsis', 10])
  })

  it('ellipsis di kiri saat dekat akhir', () => {
    expect(getPageItems(10, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10])
    expect(getPageItems(7, 10)).toEqual([1, 'start-ellipsis', 6, 7, 8, 9, 10])
  })

  it('ellipsis di kedua sisi saat di tengah', () => {
    expect(getPageItems(5, 10)).toEqual([1, 'start-ellipsis', 4, 5, 6, 'end-ellipsis', 10])
  })

  it('jumlah item selalu tetap (lebar tombol tidak loncat)', () => {
    for (let page = 1; page <= 20; page++) {
      expect(getPageItems(page, 20)).toHaveLength(7)
    }
  })
})

describe('getItemRange', () => {
  it('menghitung rentang 1-based', () => {
    expect(getItemRange(1, 12, 12)).toEqual({ start: 1, end: 12 })
    expect(getItemRange(2, 12, 12)).toEqual({ start: 13, end: 24 })
    expect(getItemRange(4, 6, 2)).toEqual({ start: 19, end: 20 })
  })

  it('0–0 saat kosong', () => {
    expect(getItemRange(3, 12, 0)).toEqual({ start: 0, end: 0 })
  })
})
