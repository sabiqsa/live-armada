import { describe, expect, it } from 'vitest'
import { getNextOffset, getOffsetFromLink, getPageInfo } from './links'

const link = (offset: number, limit = 12) =>
  `https://api-v3.mbta.com/vehicles?page[limit]=${limit}&page[offset]=${offset}`

describe('getOffsetFromLink', () => {
  it('membaca page[offset] dari link (encoded maupun tidak)', () => {
    expect(getOffsetFromLink(link(24))).toBe(24)
    expect(getOffsetFromLink('https://x.test/v?page%5Boffset%5D=36')).toBe(36)
  })

  it('mengembalikan undefined untuk link kosong, rusak, atau tanpa offset', () => {
    expect(getOffsetFromLink(undefined)).toBeUndefined()
    expect(getOffsetFromLink('bukan-url')).toBeUndefined()
    expect(getOffsetFromLink('https://x.test/v?page[limit]=5')).toBeUndefined()
    expect(getOffsetFromLink('https://x.test/v?page[offset]=-3')).toBeUndefined()
  })
})

describe('getNextOffset', () => {
  it('undefined saat tidak ada halaman berikutnya', () => {
    expect(getNextOffset({})).toBeUndefined()
    expect(getNextOffset({ next: link(20, 20) })).toBe(20)
  })
})

describe('getPageInfo', () => {
  it('menghitung total halaman dari links.last', () => {
    // contoh live: limit 2, last offset 32 → 17 halaman
    expect(getPageInfo({ last: link(32, 2) }, 2)).toEqual({ lastOffset: 32, totalPages: 17 })
    expect(getPageInfo({ last: link(84) }, 12)).toEqual({ lastOffset: 84, totalPages: 8 })
  })

  it('satu halaman jika links.last tidak ada', () => {
    expect(getPageInfo(undefined, 12)).toEqual({ lastOffset: 0, totalPages: 1 })
  })
})
