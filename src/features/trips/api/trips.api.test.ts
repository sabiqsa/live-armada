import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchFirstDepartures, fetchTripsPage } from './trips.api'

const json = (body: unknown, status = 200) => Response.json(body, { status })

afterEach(() => vi.unstubAllGlobals())

describe('fetchTripsPage', () => {
  it('menggabungkan trip + rute (include) + jam berangkat (/schedules)', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url.includes('/trips')) {
        return json({
          data: [
            {
              type: 'trip',
              id: 't1',
              attributes: { headsign: 'Woodlawn', name: '', direction_id: 0 },
              relationships: { route: { data: { type: 'route', id: '111' } } },
            },
          ],
          included: [
            {
              type: 'route',
              id: '111',
              attributes: { short_name: '111', direction_names: ['Outbound', 'Inbound'] },
            },
          ],
          links: {},
        })
      }
      return json({
        data: [
          {
            type: 'schedule',
            id: 's1',
            attributes: { departure_time: '2026-11-30T04:57:00-05:00' },
            relationships: { trip: { data: { type: 'trip', id: 't1' } } },
          },
        ],
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    const page = await fetchTripsPage({ routeIds: ['111'], date: '2026-11-30', offset: 0 })

    expect(page.items[0]).toMatchObject({
      id: 't1',
      route: { name: '111', directionNames: ['Outbound', 'Inbound'] },
      departureTime: '2026-11-30T04:57:00-05:00',
    })
    const schedulesUrl = new URL(String(fetchMock.mock.calls[1]?.[0]))
    expect(schedulesUrl.pathname).toBe('/schedules')
    expect(schedulesUrl.searchParams.get('filter[trip]')).toBe('t1')
    expect(schedulesUrl.searchParams.get('filter[stop_sequence]')).toBe('first')
  })
})

describe('fetchFirstDepartures', () => {
  it('jadwal gagal → tetap jalan tanpa jam (tidak menggagalkan daftar trip)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => json({ errors: [] }, 503)),
    )
    await expect(fetchFirstDepartures(['t1'])).resolves.toEqual(new Map())
  })

  it('tanpa trip → tidak ada request', async () => {
    const fetchMock = vi.fn()
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchFirstDepartures([])).resolves.toEqual(new Map())
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
