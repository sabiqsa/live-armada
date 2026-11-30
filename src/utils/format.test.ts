import { describe, expect, it } from 'vitest'
import { formatCoordinate, formatRelativeTime, isStale } from './format'

describe('formatRelativeTime', () => {
  const now = Date.parse('2026-11-30T07:00:00Z')

  it('detik, menit, jam yang lalu', () => {
    expect(formatRelativeTime('2026-11-30T06:59:50Z', now)).toMatch(/10 detik/)
    expect(formatRelativeTime('2026-11-30T06:55:00Z', now)).toMatch(/5 menit/)
    expect(formatRelativeTime('2026-11-30T05:00:00Z', now)).toMatch(/2 jam/)
  })

  it('menghormati offset zona waktu dari API (-05:00 Boston)', () => {
    // 02:00 di Boston = 07:00 UTC
    expect(formatRelativeTime('2026-11-30T01:59:30-05:00', now)).toMatch(/30 detik/)
  })

  it('"—" untuk nilai kosong/rusak', () => {
    expect(formatRelativeTime(null, now)).toBe('—')
    expect(formatRelativeTime('bukan tanggal', now)).toBe('—')
  })
})

describe('formatCoordinate', () => {
  it('5 desimal', () => {
    expect(formatCoordinate(42.272912)).toBe('42.27291')
    expect(formatCoordinate(-71.0935149)).toBe('-71.09351')
  })

  it('"—" untuk null', () => {
    expect(formatCoordinate(null)).toBe('—')
  })
})

describe('isStale', () => {
  const now = Date.parse('2026-11-30T10:00:00Z')

  it('lebih dari 10 menit → basi', () => {
    expect(isStale('2026-11-30T09:49:00Z', now)).toBe(true)
    expect(isStale('2026-11-30T09:51:00Z', now)).toBe(false)
  })

  it('nilai kosong/rusak → tidak dianggap basi', () => {
    expect(isStale(null, now)).toBe(false)
    expect(isStale('bukan tanggal', now)).toBe(false)
  })

  it('batas bisa diatur', () => {
    expect(isStale('2026-11-30T09:59:00Z', now, 30_000)).toBe(true)
  })
})
