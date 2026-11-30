import { useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { fetchRoutesPage, routeKeys } from '../api/routes.api'

export function useInfiniteRoutes() {
  const query = useInfiniteQuery({
    queryKey: routeKeys.infinite(),
    queryFn: ({ pageParam, signal }) => fetchRoutesPage(pageParam, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    // Daftar rute jarang berubah: cukup diambil sekali per sesi
    staleTime: 60 * 60_000,
  })

  const routes = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data])

  return { ...query, routes }
}
