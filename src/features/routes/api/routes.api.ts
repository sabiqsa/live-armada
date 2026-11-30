import { apiGet } from '@/lib/http/client'
import { getNextOffset } from '@/lib/jsonapi/links'
import type { CollectionDocument } from '@/lib/jsonapi/types'
import type { RouteResource } from '@/types/mbta'
import type { RoutePage } from '../types'
import { mapRoute } from '../utils/route-utils'

export const ROUTE_PAGE_SIZE = 30

const ROUTE_FIELDS = ['short_name', 'long_name', 'color', 'text_color', 'type', 'direction_names']

export const routeKeys = {
  all: ['routes'] as const,
  infinite: () => [...routeKeys.all, 'infinite'] as const,
}

export async function fetchRoutesPage(offset: number, signal?: AbortSignal): Promise<RoutePage> {
  const doc = await apiGet<CollectionDocument<RouteResource>>('/routes', {
    signal,
    params: {
      'page[offset]': offset,
      'page[limit]': ROUTE_PAGE_SIZE,
      // Urutan resmi MBTA: kereta dulu, lalu bus, dst.
      sort: 'sort_order',
      'fields[route]': ROUTE_FIELDS,
    },
  })
  return { items: doc.data.map(mapRoute), nextOffset: getNextOffset(doc.links) }
}
