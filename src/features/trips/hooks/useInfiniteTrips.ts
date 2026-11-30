import { useInfiniteQuery } from '@tanstack/react-query'
import { useMemo, useState } from 'react'
import { fetchTripsPage, tripKeys } from '../api/trips.api'
import { getServiceDate } from '../utils/trip-utils'

export function useInfiniteTrips(routeIds: string[]) {
  // Tanggal layanan dihitung sekali per mount supaya query key stabil
  const [date] = useState(() => getServiceDate())
  // Urutan pilihan rute tidak mengubah hasil → urutkan supaya cache dipakai ulang
  const sortedRouteIds = useMemo(() => [...routeIds].sort(), [routeIds])

  const query = useInfiniteQuery({
    queryKey: tripKeys.infinite({ routeIds: sortedRouteIds, date }),
    queryFn: ({ pageParam, signal }) =>
      fetchTripsPage({ routeIds: sortedRouteIds, date, offset: pageParam }, signal),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
    enabled: sortedRouteIds.length > 0,
    staleTime: 10 * 60_000,
  })

  const trips = useMemo(() => query.data?.pages.flatMap((page) => page.items) ?? [], [query.data])

  return { ...query, trips }
}
