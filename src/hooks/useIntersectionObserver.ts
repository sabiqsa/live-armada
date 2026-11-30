import { useEffect, useRef, useState } from 'react'

interface Options {
  /** false = berhenti mengamati (mis. tidak ada halaman berikutnya / sedang fetching) */
  enabled?: boolean
  /** Mulai memuat sebelum sentinel benar-benar terlihat */
  rootMargin?: string
}

/**
 * Panggil `onIntersect` saat elemen sentinel terlihat. Dipakai untuk infinite scroll.
 *
 * Observer dibuat ulang setiap `enabled` berubah. Ini penting: setelah satu halaman selesai
 * dimuat, jika sentinel MASIH terlihat (list pendek), observer baru langsung memicu callback
 * lagi, jadi list terus terisi sampai bisa di-scroll.
 */
export function useIntersectionObserver<T extends Element>(
  onIntersect: () => void,
  { enabled = true, rootMargin = '80px' }: Options = {},
) {
  const [node, setNode] = useState<T | null>(null)
  const callbackRef = useRef(onIntersect)

  useEffect(() => {
    callbackRef.current = onIntersect
  }, [onIntersect])

  useEffect(() => {
    if (!node || !enabled || typeof IntersectionObserver === 'undefined') return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) callbackRef.current()
      },
      { rootMargin },
    )
    observer.observe(node)
    return () => observer.disconnect()
  }, [node, enabled, rootMargin])

  // Callback ref: aman dipakai pada elemen yang baru muncul belakangan (mis. dropdown dibuka)
  return setNode
}
