import { http, HttpResponse } from 'msw'
import { routes, trips, vehicles } from './fixtures'

export const API = 'https://api-v3.mbta.com'

const list = (param: string | null) => (param ? param.split(',') : [])

/** Paginasi ala MBTA: data sesuai offset/limit + links first/next/last (tanpa total count). */
function paginate<T>(url: URL, items: T[], defaultLimit = items.length || 1) {
  const limit = Number(url.searchParams.get('page[limit]') ?? defaultLimit)
  const offset = Number(url.searchParams.get('page[offset]') ?? 0)
  const link = (o: number) => {
    const u = new URL(url)
    u.searchParams.set('page[offset]', String(o))
    return u.toString()
  }
  const lastOffset = items.length === 0 ? 0 : Math.floor((items.length - 1) / limit) * limit
  return {
    data: items.slice(offset, offset + limit),
    links: {
      first: link(0),
      ...(lastOffset > 0 && { last: link(lastOffset) }),
      ...(offset + limit < items.length && { next: link(offset + limit) }),
    },
  }
}

export const handlers = [
  http.get(`${API}/vehicles`, ({ request }) => {
    const url = new URL(request.url)
    const tripIds = list(url.searchParams.get('filter[trip]'))
    const routeIds = list(url.searchParams.get('filter[route]'))

    // Sama seperti MBTA asli: filter[trip] tidak boleh digabung filter lain
    if (tripIds.length > 0 && routeIds.length > 0) {
      return HttpResponse.json({ errors: [{ code: 'bad_request' }] }, { status: 400 })
    }

    const filtered = vehicles.filter((v) => {
      if (tripIds.length) return tripIds.includes(v.relationships.trip.data.id)
      if (routeIds.length) return routeIds.includes(v.relationships.route.data.id)
      return true
    })

    const page = paginate(url, filtered)
    const included = url.searchParams.get('include')?.includes('route')
      ? routes.filter((r) => page.data.some((v) => v.relationships.route.data.id === r.id))
      : undefined
    return HttpResponse.json({ ...page, included })
  }),

  http.get(`${API}/vehicles/:id`, ({ params }) => {
    const vehicle = vehicles.find((v) => v.id === params.id)
    if (!vehicle) {
      return HttpResponse.json({ errors: [{ code: 'not_found' }] }, { status: 404 })
    }
    const route = routes.find((r) => r.id === vehicle.relationships.route.data.id)
    const trip = trips.find((t) => t.id === vehicle.relationships.trip.data.id)
    return HttpResponse.json({ data: vehicle, included: [route, trip].filter(Boolean) })
  }),

  http.get(`${API}/routes`, ({ request }) => {
    return HttpResponse.json(paginate(new URL(request.url), routes))
  }),

  http.get(`${API}/trips`, ({ request }) => {
    const url = new URL(request.url)
    const routeIds = list(url.searchParams.get('filter[route]'))
    // Sama seperti MBTA asli: /trips wajib punya filter
    if (routeIds.length === 0) {
      return HttpResponse.json({ errors: [{ code: 'bad_request' }] }, { status: 400 })
    }
    const filtered = trips.filter((t) => routeIds.includes(t.relationships.route.data.id))
    const page = paginate(url, filtered)
    const included = url.searchParams.get('include')?.includes('route')
      ? routes.filter((r) => page.data.some((t) => t.relationships.route.data.id === r.id))
      : undefined
    return HttpResponse.json({ ...page, included })
  }),

  // Jam berangkat dari halte pertama: trip-N berangkat 05.00 + N menit (waktu Boston)
  http.get(`${API}/schedules`, ({ request }) => {
    const tripIds = list(new URL(request.url).searchParams.get('filter[trip]'))
    return HttpResponse.json({
      data: tripIds.map((id) => {
        const n = Number(id.replace('trip-', ''))
        return {
          type: 'schedule',
          id: `schedule-${id}`,
          attributes: {
            departure_time: `2026-11-30T05:${String(n).padStart(2, '0')}:00-05:00`,
          },
          relationships: { trip: { data: { type: 'trip', id } } },
        }
      }),
    })
  }),
]
