import { describe, expect, it } from 'vitest'
import { DEFAULT_LIMIT, parsePaginationParams } from './usePaginationParams'

const parse = (query: string) => parsePaginationParams(new URLSearchParams(query))

describe('parsePaginationParams', () => {
  it('default saat kosong', () => {
    expect(parse('')).toEqual({ page: 1, limit: DEFAULT_LIMIT })
  })

  it('membaca nilai valid', () => {
    expect(parse('page=3&limit=24')).toEqual({ page: 3, limit: 24 })
  })

  it('jatuh ke default untuk nilai tidak valid', () => {
    expect(parse('page=0&limit=7')).toEqual({ page: 1, limit: DEFAULT_LIMIT })
    expect(parse('page=-2&limit=abc')).toEqual({ page: 1, limit: DEFAULT_LIMIT })
    expect(parse('page=2.5&limit=1000')).toEqual({ page: 1, limit: DEFAULT_LIMIT })
  })
})
