import { act, renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router'
import { describe, expect, it } from 'vitest'
import { parseVehicleFilters, useVehicleFilterParams } from './useVehicleFilterParams'

const parse = (query: string) => parseVehicleFilters(new URLSearchParams(query))

describe('parseVehicleFilters', () => {
  it('membaca daftar dipisah koma, buang duplikat & nilai kosong', () => {
    expect(parse('route=Red,28,,Red&trip=1,2')).toEqual({
      routeIds: ['Red', '28'],
      tripIds: ['1', '2'],
    })
  })

  it('trip diabaikan jika tidak ada rute', () => {
    expect(parse('trip=1,2')).toEqual({ routeIds: [], tripIds: [] })
  })
})

function renderWithUrl(initialUrl: string) {
  let location!: ReturnType<typeof useLocation>
  const Probe = ({ children }: { children: ReactNode }) => {
    location = useLocation()
    return children
  }

  return {
    ...renderHook(() => useVehicleFilterParams(), {
      wrapper: ({ children }) => (
        <RouterProvider
          router={createMemoryRouter([{ path: '/', element: <Probe>{children}</Probe> }], {
            initialEntries: [initialUrl],
          })}
        />
      ),
    }),
    getSearch: () => location.search,
  }
}

describe('useVehicleFilterParams', () => {
  it('mengubah filter → URL diperbarui dan halaman kembali ke 1', () => {
    const { result, getSearch } = renderWithUrl('/?page=3&limit=24')

    act(() => result.current.setFilters({ routeIds: ['Red', '28'], tripIds: ['t1'] }))

    const params = new URLSearchParams(getSearch())
    expect(params.get('route')).toBe('Red,28')
    expect(params.get('trip')).toBe('t1')
    expect(params.get('page')).toBeNull()
    expect(params.get('limit')).toBe('24') // pengaturan lain tidak ikut hilang
    expect(result.current.filters).toEqual({ routeIds: ['Red', '28'], tripIds: ['t1'] })
  })

  it('clearFilters menghapus rute & trip', () => {
    const { result, getSearch } = renderWithUrl('/?route=Red&trip=t1')
    act(() => result.current.clearFilters())
    expect(getSearch()).toBe('')
  })

  it('objek filter stabil selama URL tidak berubah', () => {
    const { result, rerender } = renderWithUrl('/?route=Red')
    const first = result.current.filters
    rerender()
    expect(result.current.filters).toBe(first)
  })
})
