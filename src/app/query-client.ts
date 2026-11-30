import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/lib/http/api-error'

const MAX_RETRIES = 2

export function isRateLimited(error: unknown): boolean {
  return error instanceof ApiError && error.status === 429
}

/** Retry hanya untuk error yang mungkin sembuh sendiri (jaringan, timeout, 5xx, 429). */
export function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError) {
    // 429: retry hanya jika server memberi tahu kapan kuota reset. Header x-ratelimit-*
    // MBTA tidak di-expose lewat CORS, jadi di browser biasanya tidak diketahui → jangan
    // retry buta (hanya akan menghabiskan kuota lagi); biarkan user menekan "Coba lagi".
    if (error.status === 429) return error.retryAfterMs !== undefined && failureCount < 1
    if (error.status !== undefined && error.status >= 400 && error.status < 500) return false
  }
  return failureCount < MAX_RETRIES
}

export function retryDelay(attempt: number, error: unknown): number {
  if (error instanceof ApiError && error.retryAfterMs !== undefined) {
    return Math.min(error.retryAfterMs, 30_000)
  }
  return Math.min(1000 * 2 ** attempt, 8000)
}

export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 10_000,
        gcTime: 5 * 60_000,
        retry: shouldRetry,
        retryDelay,
        refetchOnWindowFocus: false,
      },
    },
  })
}
