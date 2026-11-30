import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import VehicleMap from './VehicleMap'

// Leaflet butuh layout & canvas asli; react-leaflet diganti stub yang mencatat props-nya
const setView = vi.fn()
vi.mock('react-leaflet', () => ({
  MapContainer: ({ children, center, ...rest }: { children: ReactNode; center: number[] }) => (
    <div data-testid="map" data-center={center.join(',')} aria-label={rest['aria-label' as never]}>
      {children}
    </div>
  ),
  TileLayer: ({ url }: { url: string }) => <div data-testid="tiles" data-url={url} />,
  Marker: ({
    children,
    position,
    title,
  }: {
    children: ReactNode
    position: number[]
    title: string
  }) => (
    <div data-testid="vehicle-marker" data-position={position.join(',')} title={title}>
      {children}
    </div>
  ),
  CircleMarker: ({ children, center }: { children: ReactNode; center: number[] }) => (
    <div data-testid="stop-marker" data-center={center.join(',')}>
      {children}
    </div>
  ),
  Tooltip: ({ children }: { children: ReactNode }) => <span>{children}</span>,
  useMap: () => ({
    setView,
    getZoom: () => 15,
    invalidateSize: vi.fn(),
    getContainer: () => document.createElement('div'),
  }),
}))

describe('VehicleMap', () => {
  it('peta berpusat di kendaraan, tile OpenStreetMap, marker berlabel', () => {
    render(
      <VehicleMap latitude={42.37} longitude={-71.08} bearing={145} label="3701" color="00843D" />,
    )

    expect(screen.getByTestId('map')).toHaveAttribute('data-center', '42.37,-71.08')
    expect(screen.getByTestId('map')).toHaveAttribute('aria-label', 'Peta posisi kendaraan 3701')
    expect(screen.getByTestId('tiles').getAttribute('data-url')).toContain('openstreetmap.org')
    expect(screen.getByTestId('vehicle-marker')).toHaveAttribute('title', 'Kendaraan 3701')
    expect(setView).toHaveBeenCalledWith([42.37, -71.08], 15, { animate: true })
  })

  it('menampilkan halte saat ini jika koordinatnya ada', () => {
    render(
      <VehicleMap
        latitude={42.37}
        longitude={-71.08}
        bearing={null}
        label="3701"
        color={null}
        stop={{ name: 'Lechmere', latitude: 42.371, longitude: -71.076 }}
      />,
    )
    expect(screen.getByTestId('stop-marker')).toHaveAttribute('data-center', '42.371,-71.076')
    expect(screen.getByText('Halte: Lechmere')).toBeInTheDocument()
  })

  it('tanpa koordinat halte → tidak ada marker halte', () => {
    render(
      <VehicleMap
        latitude={42.37}
        longitude={-71.08}
        bearing={null}
        label="3701"
        color={null}
        stop={{ name: 'X', latitude: null, longitude: null }}
      />,
    )
    expect(screen.queryByTestId('stop-marker')).not.toBeInTheDocument()
  })
})
