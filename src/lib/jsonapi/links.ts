/** Ambil nilai `page[offset]` dari link pagination MBTA. */
export function getOffsetFromLink(link: string | undefined | null): number | undefined {
  if (!link) return undefined
  try {
    const raw = new URL(link).searchParams.get('page[offset]')
    if (raw === null) return undefined
    const offset = Number(raw)
    return Number.isInteger(offset) && offset >= 0 ? offset : undefined
  } catch {
    return undefined
  }
}

/** Offset halaman berikutnya untuk useInfiniteQuery; undefined = tidak ada halaman lagi. */
export function getNextOffset(links: { next?: string } | undefined): number | undefined {
  return getOffsetFromLink(links?.next)
}

export interface PageInfo {
  /** Offset halaman terakhir. 0 jika hanya ada satu halaman. */
  lastOffset: number
  totalPages: number
}

/**
 * MBTA tidak mengirim total count. Jumlah halaman diturunkan dari `links.last`.
 * Tanpa `links.last` berarti hanya ada satu halaman.
 */
export function getPageInfo(links: { last?: string } | undefined, limit: number): PageInfo {
  const lastOffset = getOffsetFromLink(links?.last) ?? 0
  return {
    lastOffset,
    totalPages: Math.floor(lastOffset / limit) + 1,
  }
}
