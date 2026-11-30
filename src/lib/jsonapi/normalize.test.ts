import { describe, expect, it } from 'vitest'
import { indexIncluded, resolveRelationship } from './normalize'

const included = [
  { type: 'route', id: 'Red', attributes: { long_name: 'Red Line' } },
  { type: 'trip', id: 't-1', attributes: { headsign: 'Alewife' } },
]

describe('resolveRelationship', () => {
  const index = indexIncluded(included)

  it('menemukan resource relasi berdasarkan type + id', () => {
    const route = resolveRelationship({ data: { type: 'route', id: 'Red' } }, index)
    expect(route?.attributes).toEqual({ long_name: 'Red Line' })
  })

  it('null jika relasi kosong, tidak ada, atau tidak ikut di-include', () => {
    expect(resolveRelationship({ data: null }, index)).toBeNull()
    expect(resolveRelationship(undefined, index)).toBeNull()
    expect(resolveRelationship({ data: { type: 'stop', id: 'x' } }, index)).toBeNull()
  })

  it('tidak tertukar antar type dengan id yang sama', () => {
    const idx = indexIncluded([
      { type: 'route', id: '1', attributes: { kind: 'route' } },
      { type: 'trip', id: '1', attributes: { kind: 'trip' } },
    ])
    expect(resolveRelationship({ data: { type: 'trip', id: '1' } }, idx)?.attributes).toEqual({
      kind: 'trip',
    })
  })
})
