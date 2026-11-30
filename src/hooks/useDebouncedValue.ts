import { useEffect, useState } from 'react'

/** Nilai yang baru ikut berubah setelah `value` stabil selama `delayMs` (mis. selesai mengetik). */
export function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value)

  useEffect(() => {
    const id = window.setTimeout(() => setDebounced(value), delayMs)
    return () => window.clearTimeout(id)
  }, [value, delayMs])

  return debounced
}
