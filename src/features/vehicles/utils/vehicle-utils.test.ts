import { describe, expect, it } from 'vitest'
import { indexIncluded } from '@/lib/jsonapi/normalize'
import type { RouteResource, VehicleResource } from '@/types/mbta'
import { buildVehicleFilterParams } from './build-vehicle-params'
import { mapVehicle } from './map-vehicle'
import { getStatusMeta } from './status-map'

describe('buildVehicleFilterParams', () => {
  it('tanpa filter → kosong', () => {
    expect(buildVehicleFilterParams({ routeIds: [], tripIds: [] })).toEqual({})
  })

  it('hanya rute → filter[route]', () => {
    expect(buildVehicleFilterParams({ routeIds: ['Red', '28'], tripIds: [] })).toEqual({
      'filter[route]': ['Red', '28'],
    })
  })

  it('ada trip → HANYA filter[trip] (MBTA menolak kombinasi trip + filter lain)', () => {
    expect(buildVehicleFilterParams({ routeIds: ['Red'], tripIds: ['t1', 't2'] })).toEqual({
      'filter[trip]': ['t1', 't2'],
    })
  })
})

const route: RouteResource = {
  type: 'route',
  id: '28',
  attributes: {
    short_name: '28',
    long_name: 'Mattapan Station - Ruggles Station',
    color: 'FFC72C',
    text_color: '000000',
    type: 3,
  },
}

const vehicle: VehicleResource = {
  type: 'vehicle',
  id: 'y1201',
  attributes: {
    label: '1201',
    current_status: 'IN_TRANSIT_TO',
    latitude: 42.272912,
    longitude: -71.093514,
    updated_at: '2026-11-30T02:14:23-05:00',
  },
  relationships: {
    route: { data: { type: 'route', id: '28' } },
    trip: { data: { type: 'trip', id: '78295244' } },
    stop: { data: null },
  },
}

describe('mapVehicle', () => {
  it('merapikan resource JSON:API + relasi route dari included', () => {
    expect(mapVehicle(vehicle, indexIncluded([route]))).toEqual({
      id: 'y1201',
      label: '1201',
      status: 'IN_TRANSIT_TO',
      latitude: 42.272912,
      longitude: -71.093514,
      updatedAt: '2026-11-30T02:14:23-05:00',
      routeId: '28',
      tripId: '78295244',
      stopId: null,
      route: {
        id: '28',
        name: '28',
        longName: 'Mattapan Station - Ruggles Station',
        color: 'FFC72C',
        textColor: '000000',
        type: 3,
      },
    })
  })

  it('fallback label ke id, route null jika tidak di-include', () => {
    const noLabel = { ...vehicle, attributes: { ...vehicle.attributes, label: null } }
    const result = mapVehicle(noLabel, indexIncluded([]))
    expect(result.label).toBe('y1201')
    expect(result.route).toBeNull()
    expect(result.routeId).toBe('28')
  })

  it('nama rute fallback ke long_name jika short_name kosong (mis. Red Line)', () => {
    const red: RouteResource = {
      ...route,
      id: 'Red',
      attributes: { ...route.attributes, short_name: '', long_name: 'Red Line' },
    }
    const v = {
      ...vehicle,
      relationships: { route: { data: { type: 'route' as const, id: 'Red' } } },
    }
    expect(mapVehicle(v, indexIncluded([red])).route?.name).toBe('Red Line')
  })
})

describe('getStatusMeta', () => {
  it('memetakan status ke label Indonesia', () => {
    expect(getStatusMeta('IN_TRANSIT_TO').label).toBe('Dalam perjalanan')
    expect(getStatusMeta('STOPPED_AT').label).toBe('Berhenti')
    expect(getStatusMeta('INCOMING_AT').label).toBe('Segera tiba')
  })

  it('status kosong → "Tidak diketahui"', () => {
    expect(getStatusMeta(null).label).toBe('Tidak diketahui')
  })
})
