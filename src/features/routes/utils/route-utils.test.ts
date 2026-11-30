import { describe, expect, it } from 'vitest'
import type { RouteResource } from '@/types/mbta'
import { mapRoute, toRouteOption } from './route-utils'

const resource = (id: string, attributes: Partial<RouteResource['attributes']>): RouteResource => ({
  type: 'route',
  id,
  attributes: {
    short_name: '',
    long_name: null,
    color: null,
    text_color: null,
    type: null,
    ...attributes,
  },
})

describe('toRouteOption', () => {
  it('rute MRT: nama panjang jadi label, jenis jadi deskripsi', () => {
    const red = mapRoute(resource('Red', { long_name: 'Red Line', color: 'DA291C', type: 1 }))
    expect(toRouteOption(red)).toEqual({
      value: 'Red',
      label: 'Red Line',
      description: 'MRT',
      color: 'DA291C',
    })
  })

  it('rute bus: nomor jadi label, trayek di deskripsi', () => {
    const bus = mapRoute(
      resource('28', {
        short_name: '28',
        long_name: 'Mattapan Station - Ruggles Station',
        type: 3,
      }),
    )
    expect(toRouteOption(bus).label).toBe('28')
    expect(toRouteOption(bus).description).toBe('Bus · Mattapan Station - Ruggles Station')
  })
})
