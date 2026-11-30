import { describe, expect, it } from 'vitest'
import { indexIncluded } from '@/lib/jsonapi/normalize'
import type { RouteResource, TripResource } from '@/types/mbta'
import { formatServiceTime, getServiceDate, mapTrip, toTripOption } from './trip-utils'

describe('getServiceDate', () => {
  it('memakai tanggal di zona waktu Boston, bukan zona pengguna', () => {
    // 12.00 UTC = 07.00 Boston (EST, -05:00), tanggal sama
    expect(getServiceDate(new Date('2026-11-30T12:00:00Z'))).toBe('2026-11-30')
    // 03.30 UTC tgl 1 Des = 22.30 Boston tgl 30 Nov (di WIB sudah tgl 1 Des)
    expect(getServiceDate(new Date('2026-12-01T03:30:00Z'))).toBe('2026-11-30')
  })

  it('sebelum 03.00 Boston masih dihitung hari layanan sebelumnya', () => {
    // 07.14 UTC = 02.14 Boston tgl 30 → hari layanan 29
    expect(getServiceDate(new Date('2026-11-30T07:14:00Z'))).toBe('2026-11-29')
    // 08.00 UTC = 03.00 Boston → sudah hari layanan baru
    expect(getServiceDate(new Date('2026-11-30T08:00:00Z'))).toBe('2026-11-30')
  })

  it('menangani pergantian bulan & tahun', () => {
    // 06.00 UTC 1 Jan = 01.00 Boston 1 Jan → hari layanan 31 Des tahun lalu
    expect(getServiceDate(new Date('2027-01-01T06:00:00Z'))).toBe('2026-12-31')
  })
})

const tripResource: TripResource = {
  type: 'trip',
  id: '77871021',
  attributes: { headsign: 'Alewife', name: '', direction_id: 1 },
  relationships: { route: { data: { type: 'route', id: 'Red' } } },
}

describe('toTripOption', () => {
  const redLine: RouteResource = {
    type: 'route',
    id: 'Red',
    attributes: {
      short_name: '',
      long_name: 'Red Line',
      color: null,
      text_color: null,
      type: 1,
      direction_names: ['South', 'North'],
    },
  }

  it('membedakan trip dengan headsign sama lewat nomor, rute, dan arah (dari include=route)', () => {
    const trip = mapTrip(tripResource, indexIncluded([redLine]))
    expect(trip.route).toEqual({ name: 'Red Line', directionNames: ['South', 'North'] })
    expect(toTripOption(trip)).toEqual({
      value: '77871021',
      label: 'Tujuan: Alewife',
      description: 'Trip 77871021 · Red Line · arah North',
    })
  })

  it('tetap informatif tanpa data rute (route tidak ikut di-include)', () => {
    const trip = mapTrip({
      ...tripResource,
      attributes: { headsign: null, name: '502', direction_id: null },
    })
    expect(toTripOption(trip)).toEqual({
      value: '77871021',
      label: 'Trip 77871021',
      description: 'Trip 502 · Red',
    })
  })
})

describe('jam keberangkatan', () => {
  it('ditampilkan dalam waktu Boston, bukan waktu pengguna', () => {
    expect(formatServiceTime('2026-11-30T04:57:00-05:00')).toBe('04.57')
    // 09.57 UTC = 04.57 Boston
    expect(formatServiceTime('2026-11-30T09:57:00Z')).toBe('04.57')
    expect(formatServiceTime(null)).toBeNull()
    expect(formatServiceTime('bukan jam')).toBeNull()
  })

  it('jam berangkat jadi bagian pertama deskripsi opsi trip', () => {
    const trip = { ...mapTrip(tripResource), departureTime: '2026-11-30T04:57:00-05:00' }
    expect(toTripOption(trip).description).toBe('Berangkat 04.57 · Trip 77871021 · Red')
  })
})
