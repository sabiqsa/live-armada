import { type IncludedIndex, resolveRelationship } from '@/lib/jsonapi/normalize'
import type { RouteResource, StopResource, TripResource, VehicleResource } from '@/types/mbta'
import type { VehicleDetail } from '../types'
import { mapVehicle } from './map-vehicle'

export function mapVehicleDetail(
  resource: VehicleResource,
  included: IncludedIndex,
): VehicleDetail {
  const a = resource.attributes
  const rel = resource.relationships
  const route = resolveRelationship<RouteResource>(rel?.route, included)
  const trip = resolveRelationship<TripResource>(rel?.trip, included)
  const stop = resolveRelationship<StopResource>(rel?.stop, included)

  const directionId = a.direction_id ?? trip?.attributes.direction_id ?? null
  const direction =
    directionId !== null && route
      ? {
          name: route.attributes.direction_names?.[directionId] ?? null,
          destination: route.attributes.direction_destinations?.[directionId] ?? null,
        }
      : null

  return {
    ...mapVehicle(resource, included),
    bearing: a.bearing ?? null,
    speed: a.speed ?? null,
    directionId,
    currentStopSequence: a.current_stop_sequence ?? null,
    occupancyStatus: a.occupancy_status ?? null,
    revenue: a.revenue ?? null,
    carriages: (a.carriages ?? []).map((c, i) => ({
      label: c.label || `Gerbong ${i + 1}`,
      occupancyStatus: c.occupancy_status,
      occupancyPercentage: c.occupancy_percentage,
    })),
    direction,
    routeDescription: route?.attributes.description ?? null,
    trip: trip
      ? { id: trip.id, headsign: trip.attributes.headsign, name: trip.attributes.name }
      : null,
    stop: stop
      ? {
          id: stop.id,
          name: stop.attributes.name || stop.id,
          platformName: stop.attributes.platform_name ?? null,
          latitude: stop.attributes.latitude ?? null,
          longitude: stop.attributes.longitude ?? null,
        }
      : null,
  }
}
