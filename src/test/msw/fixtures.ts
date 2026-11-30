/** Data palsu berbentuk JSON:API MBTA untuk test integrasi. */

export const routes = [
  {
    type: 'route',
    id: 'Red',
    attributes: {
      short_name: '',
      long_name: 'Red Line',
      color: 'DA291C',
      text_color: 'FFFFFF',
      type: 1,
      direction_names: ['South', 'North'],
      direction_destinations: ['Ashmont/Braintree', 'Alewife'],
    },
  },
  {
    type: 'route',
    id: '28',
    attributes: {
      short_name: '28',
      long_name: 'Mattapan Station - Ruggles Station',
      color: 'FFC72C',
      text_color: '000000',
      type: 3,
      direction_names: ['Outbound', 'Inbound'],
      direction_destinations: ['Mattapan', 'Ruggles'],
    },
  },
]

const STATUSES = ['IN_TRANSIT_TO', 'STOPPED_AT', 'INCOMING_AT'] as const

/** 14 kendaraan: 5 Red Line + 9 bus 28, label v01..v14 */
export const vehicles = Array.from({ length: 14 }, (_, i) => {
  const n = i + 1
  const routeId = n <= 5 ? 'Red' : '28'
  return {
    type: 'vehicle',
    id: `veh-${n}`,
    attributes: {
      label: `v${String(n).padStart(2, '0')}`,
      current_status: STATUSES[i % 3],
      latitude: 42.3 + n / 1000,
      longitude: -71.1 - n / 1000,
      updated_at: new Date(Date.now() - n * 10_000).toISOString(),
      bearing: n * 20,
      speed: n,
      direction_id: 1,
      current_stop_sequence: n,
      occupancy_status: null,
      revenue: 'REVENUE',
    },
    relationships: {
      route: { data: { type: 'route', id: routeId } },
      trip: { data: { type: 'trip', id: `trip-${n}` } },
      stop: { data: null },
    },
  }
})

export const trips = vehicles.map((v, i) => ({
  type: 'trip',
  id: `trip-${i + 1}`,
  attributes: { headsign: i < 5 ? 'Alewife' : 'Ruggles', name: '', direction_id: 1 },
  relationships: { route: v.relationships.route },
}))
