import { describe, expect, it } from 'vitest'
import { indexIncluded } from '@/lib/jsonapi/normalize'
import type { RouteResource, StopResource, TripResource, VehicleResource } from '@/types/mbta'
import { formatBearing, formatOccupancy, formatRevenue, formatSpeed } from './detail-format'
import { mapVehicleDetail } from './map-vehicle-detail'

const vehicle: VehicleResource = {
  type: 'vehicle',
  id: 'O-548CDFBD',
  attributes: {
    label: '1544',
    current_status: 'STOPPED_AT',
    latitude: 42.30122,
    longitude: -71.11384,
    updated_at: '2026-11-30T01:06:18-05:00',
    bearing: 30,
    speed: 10,
    direction_id: 1,
    current_stop_sequence: 1,
    occupancy_status: null,
    revenue: 'REVENUE',
    carriages: [
      { label: '1428', occupancy_status: 'MANY_SEATS_AVAILABLE', occupancy_percentage: 5 },
      { label: null, occupancy_status: null, occupancy_percentage: null },
    ],
  },
  relationships: {
    route: { data: { type: 'route', id: 'Orange' } },
    trip: { data: { type: 'trip', id: 't1' } },
    stop: { data: { type: 'stop', id: 'Forest Hills-02' } },
  },
}

const route: RouteResource = {
  type: 'route',
  id: 'Orange',
  attributes: {
    short_name: '',
    long_name: 'Orange Line',
    color: 'ED8B00',
    text_color: 'FFFFFF',
    type: 1,
    description: 'Rapid Transit',
    direction_names: ['South', 'North'],
    direction_destinations: ['Forest Hills', 'Oak Grove'],
  },
}
const trip: TripResource = {
  type: 'trip',
  id: 't1',
  attributes: { headsign: 'Oak Grove', name: '', direction_id: 1 },
}
const stop: StopResource = {
  type: 'stop',
  id: 'Forest Hills-02',
  attributes: { name: 'Forest Hills', platform_name: 'Track 2', latitude: 42.3, longitude: -71.1 },
}

describe('mapVehicleDetail', () => {
  it('menggabungkan vehicle + route + trip + stop dari included', () => {
    const detail = mapVehicleDetail(vehicle, indexIncluded([route, trip, stop]))
    expect(detail).toMatchObject({
      id: 'O-548CDFBD',
      label: '1544',
      bearing: 30,
      speed: 10,
      revenue: 'REVENUE',
      direction: { name: 'North', destination: 'Oak Grove' },
      routeDescription: 'Rapid Transit',
      trip: { id: 't1', headsign: 'Oak Grove' },
      stop: { name: 'Forest Hills', platformName: 'Track 2', latitude: 42.3, longitude: -71.1 },
      route: { name: 'Orange Line', color: 'ED8B00' },
    })
    expect(detail.carriages).toEqual([
      { label: '1428', occupancyStatus: 'MANY_SEATS_AVAILABLE', occupancyPercentage: 5 },
      { label: 'Gerbong 2', occupancyStatus: null, occupancyPercentage: null },
    ])
  })

  it('aman saat trip/stop tidak ada (kendaraan menunggu di terminal)', () => {
    const idle = {
      ...vehicle,
      relationships: {
        route: vehicle.relationships?.route,
        trip: { data: null },
        stop: { data: null },
      },
    }
    const detail = mapVehicleDetail(idle, indexIncluded([route]))
    expect(detail.trip).toBeNull()
    expect(detail.stop).toBeNull()
    expect(detail.direction).toEqual({ name: 'North', destination: 'Oak Grove' })
  })
})

describe('format detail', () => {
  it('bearing → derajat + arah mata angin', () => {
    expect(formatBearing(0)).toBe('0° (Utara)')
    expect(formatBearing(30)).toBe('30° (Timur Laut)')
    expect(formatBearing(181)).toBe('181° (Selatan)')
    expect(formatBearing(350)).toBe('350° (Utara)')
    expect(formatBearing(-90)).toBe('270° (Barat)')
    expect(formatBearing(null)).toBe('—')
  })

  it('kecepatan m/s → km/jam', () => {
    expect(formatSpeed(10)).toBe('36 km/jam')
    expect(formatSpeed(0)).toBe('0 km/jam')
    expect(formatSpeed(null)).toBe('—')
  })

  it('okupansi & status layanan dalam bahasa Indonesia', () => {
    expect(formatOccupancy('FEW_SEATS_AVAILABLE')).toBe('Sedikit kursi kosong')
    expect(formatOccupancy(null)).toBe('Tidak ada data')
    expect(formatRevenue('NON_REVENUE')).toBe('Tidak melayani penumpang')
  })
})
