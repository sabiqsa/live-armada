export type PageItem = number | 'start-ellipsis' | 'end-ellipsis'

const range = (start: number, end: number) =>
  Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i)

/**
 * Daftar nomor halaman dengan ellipsis, jumlah item selalu tetap (lebar tombol tidak loncat).
 * Contoh (10 halaman, aktif 5): [1, …, 4, 5, 6, …, 10]
 */
export function getPageItems(current: number, total: number, siblings = 1): PageItem[] {
  // first + last + current + 2 sibling + 2 ellipsis
  const slots = siblings * 2 + 5
  if (total <= slots) return range(1, total)

  const left = Math.max(current - siblings, 1)
  const right = Math.min(current + siblings, total)
  const showStartEllipsis = left > 3
  const showEndEllipsis = right < total - 2
  const edgeCount = 3 + siblings * 2

  if (!showStartEllipsis && showEndEllipsis) {
    return [...range(1, edgeCount), 'end-ellipsis', total]
  }
  if (showStartEllipsis && !showEndEllipsis) {
    return [1, 'start-ellipsis', ...range(total - edgeCount + 1, total)]
  }
  return [1, 'start-ellipsis', ...range(left, right), 'end-ellipsis', total]
}

/** Rentang item yang sedang ditampilkan, 1-based. `{ start: 0, end: 0 }` jika kosong. */
export function getItemRange(page: number, limit: number, itemCount: number) {
  if (itemCount === 0) return { start: 0, end: 0 }
  const start = (page - 1) * limit + 1
  return { start, end: start + itemCount - 1 }
}
