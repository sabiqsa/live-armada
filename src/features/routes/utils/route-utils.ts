import type { SelectOption } from '@/components/ui/MultiSelectInfinite'
import { getRouteTypeLabel } from '@/lib/mbta/route-type'
import type { RouteResource } from '@/types/mbta'
import type { Route } from '../types'

export function mapRoute(resource: RouteResource): Route {
  const a = resource.attributes
  return {
    id: resource.id,
    name: a.short_name || a.long_name || resource.id,
    longName: a.long_name,
    color: a.color,
    textColor: a.text_color,
    type: a.type,
    directionNames: a.direction_names ?? [],
  }
}

/** Bus "28" → deskripsi "Bus · Mattapan Station - Ruggles Station"; "Red Line" → "MRT". */
export function toRouteOption(route: Route): SelectOption {
  const typeLabel = getRouteTypeLabel(route.type)
  const longName = route.longName && route.longName !== route.name ? route.longName : null
  return {
    value: route.id,
    label: route.name,
    description: [typeLabel, longName].filter(Boolean).join(' · ') || undefined,
    color: route.color,
  }
}
