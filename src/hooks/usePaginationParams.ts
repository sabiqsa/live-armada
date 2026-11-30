import { useCallback } from 'react'
import { useSearchParams } from 'react-router'

export const LIMIT_OPTIONS = [6, 12, 24, 48] as const
export const DEFAULT_LIMIT = 12

export interface PaginationParams {
  page: number
  limit: number
}

/** Baca & validasi `?page=&limit=` dari URL. Nilai tidak valid jatuh ke default. */
export function parsePaginationParams(searchParams: URLSearchParams): PaginationParams {
  const page = Number(searchParams.get('page'))
  const limit = Number(searchParams.get('limit'))
  return {
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    limit: (LIMIT_OPTIONS as readonly number[]).includes(limit) ? limit : DEFAULT_LIMIT,
  }
}

/** State pagination disimpan di URL: bisa di-share, di-refresh, dan tombol back berfungsi. */
export function usePaginationParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const { page, limit } = parsePaginationParams(searchParams)

  const setPage = useCallback(
    (next: number, options?: { replace?: boolean }) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          if (next <= 1) params.delete('page')
          else params.set('page', String(next))
          return params
        },
        { replace: options?.replace },
      )
    },
    [setSearchParams],
  )

  const setLimit = useCallback(
    (next: number) => {
      setSearchParams((prev) => {
        const params = new URLSearchParams(prev)
        params.delete('page') // ganti jumlah per halaman → kembali ke halaman 1
        if (next === DEFAULT_LIMIT) params.delete('limit')
        else params.set('limit', String(next))
        return params
      })
    },
    [setSearchParams],
  )

  return { page, limit, setPage, setLimit }
}
