import { type IncludedIndex, resolveRelationship } from '@/lib/jsonapi/normalize'
import type { RouteResource, VehicleResource } from '@/types/mbta'
import type { Vehicle, VehicleRouteSummary } from '../types'

export function mapRouteSummary(route: RouteResource): VehicleRouteSummary {
  const { short_name, long_name, color, text_color, type } = route.attributes
  return {
    id: route.id,
    name: short_name || long_name || route.id,
    longName: long_name,
    color,
    textColor: text_color,
    type,
  }
}

export function mapVehicle(resource: VehicleResource, included: IncludedIndex): Vehicle {
  const { attributes: a, relationships: rel } = resource
  const route = resolveRelationship<RouteResource>(rel?.route, included)

  return {
    id: resource.id,
    label: a.label || resource.id,
    status: a.current_status,
    latitude: a.latitude,
    longitude: a.longitude,
    updatedAt: a.updated_at,
    routeId: rel?.route?.data?.id ?? null,
    tripId: rel?.trip?.data?.id ?? null,
    stopId: rel?.stop?.data?.id ?? null,
    route: route ? mapRouteSummary(route) : null,
  }
}
