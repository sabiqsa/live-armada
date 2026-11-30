import { describe, expect, it } from 'vitest'
import { contrastRatio, readableTextColor } from './color'

describe('contrastRatio', () => {
  it('hitam vs putih = 21:1, warna sama = 1:1', () => {
    expect(contrastRatio('000000', 'FFFFFF')).toBeCloseTo(21, 0)
    expect(contrastRatio('#abc', 'aabbcc')).toBeCloseTo(1, 5)
  })

  it('null untuk hex tidak valid', () => {
    expect(contrastRatio('zzz', 'ffffff')).toBeNull()
  })
})

describe('readableTextColor', () => {
  it('memakai warna resmi jika kontras sudah lolos AA', () => {
    // Bus MBTA: kuning + teks hitam
    expect(readableTextColor('FFC72C', '000000')).toBe('#000000')
    // Blue Line: biru tua + teks putih
    expect(readableTextColor('003DA5', 'FFFFFF')).toBe('#FFFFFF')
  })

  it('mengganti warna resmi yang tidak terbaca (Orange Line putih di atas oranye)', () => {
    expect(contrastRatio('ED8B00', 'FFFFFF')).toBeLessThan(4.5)
    expect(readableTextColor('ED8B00', 'FFFFFF')).toBe('#000000')
  })

  it('tanpa warna pilihan → hitam/putih dengan kontras tertinggi', () => {
    expect(readableTextColor('06367C')).toBe('#ffffff')
    expect(readableTextColor('CDE6FD')).toBe('#000000')
  })
})
