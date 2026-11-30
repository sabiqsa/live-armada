import { LuBusFront, LuShip, LuTrainFront, LuTrainFrontTunnel, LuTramFront } from 'react-icons/lu'
import { describe, expect, it } from 'vitest'
import { getRouteTypeLabel, getRouteTypeMeta } from './route-type'

describe('getRouteTypeMeta', () => {
  it.each([
    [0, 'LRT', LuTramFront],
    [1, 'MRT', LuTrainFrontTunnel],
    [2, 'Kereta komuter', LuTrainFront],
    [3, 'Bus', LuBusFront],
    [4, 'Kapal feri', LuShip],
  ] as const)('type %i → %s dengan ikon yang sesuai', (type, label, icon) => {
    expect(getRouteTypeMeta(type)).toEqual({ label, icon })
  })

  it('tanpa rute / jenis tidak dikenal → "Kendaraan"', () => {
    expect(getRouteTypeMeta(null).label).toBe('Kendaraan')
    expect(getRouteTypeMeta(undefined).label).toBe('Kendaraan')
  })
})

describe('getRouteTypeLabel', () => {
  it('null jika jenis tidak diketahui (dipakai untuk deskripsi opsi rute)', () => {
    expect(getRouteTypeLabel(3)).toBe('Bus')
    expect(getRouteTypeLabel(null)).toBeNull()
  })
})
