import 'leaflet/dist/leaflet.css'
import { divIcon } from 'leaflet'
import { useEffect, useMemo } from 'react'
import { CircleMarker, MapContainer, Marker, TileLayer, Tooltip, useMap } from 'react-leaflet'
import styles from './VehicleMap.module.scss'

export interface VehicleMapProps {
  latitude: number
  longitude: number
  bearing: number | null
  label: string
  /** Warna rute (hex tanpa '#') */
  color: string | null
  stop?: { name: string; latitude: number | null; longitude: number | null } | null
}

const ZOOM = 15

/** Ikuti posisi kendaraan saat data diperbarui (polling), tanpa membuat ulang peta. */
function FollowPosition({ position }: { position: [number, number] }) {
  const map = useMap()
  const [lat, lng] = position
  useEffect(() => {
    map.setView([lat, lng], map.getZoom(), { animate: true })
  }, [map, lat, lng])
  return null
}

/**
 * Leaflet menghitung ukuran sekali saat dibuat. Di dalam popup, tinggi kolom peta baru final
 * setelah konten detail ter-render → tanpa ini sebagian peta tampil abu-abu (tile tidak dimuat).
 */
function InvalidateOnResize() {
  const map = useMap()
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize())
    observer.observe(map.getContainer())
    return () => observer.disconnect()
  }, [map])
  return null
}

/**
 * Peta posisi kendaraan (Leaflet + OpenStreetMap, tanpa API key).
 * File ini di-load secara lazy, jadi Leaflet (~150KB) hanya diunduh saat popup detail dibuka.
 */
export default function VehicleMap({
  latitude,
  longitude,
  bearing,
  label,
  color,
  stop,
}: VehicleMapProps) {
  const position: [number, number] = [latitude, longitude]

  // Marker custom: lingkaran warna rute + panah yang diputar sesuai bearing
  const icon = useMemo(
    () =>
      divIcon({
        className: styles.markerRoot,
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        html: `<div class="${styles.marker}" style="--route-color:${color ? `#${color}` : 'var(--color-brand-600)'}">
          ${
            bearing !== null
              ? `<svg class="${styles.arrow}" style="transform: rotate(${bearing}deg)" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L19 20 L12 16 L5 20 Z"/></svg>`
              : `<span class="${styles.dot}"></span>`
          }
        </div>`,
      }),
    [bearing, color],
  )

  const stopPosition: [number, number] | null =
    stop && stop.latitude !== null && stop.longitude !== null
      ? [stop.latitude, stop.longitude]
      : null

  return (
    <MapContainer
      center={position}
      zoom={ZOOM}
      scrollWheelZoom={false}
      className={styles.map}
      aria-label={`Peta posisi kendaraan ${label}`}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {stopPosition && stop && (
        <CircleMarker
          center={stopPosition}
          radius={6}
          pathOptions={{ color: '#06367c', weight: 2, fillColor: '#ffffff', fillOpacity: 1 }}
        >
          <Tooltip>Halte: {stop.name}</Tooltip>
        </CircleMarker>
      )}
      <Marker position={position} icon={icon} title={`Kendaraan ${label}`}>
        <Tooltip direction="top" offset={[0, -18]} permanent>
          {label}
        </Tooltip>
      </Marker>
      <FollowPosition position={position} />
      <InvalidateOnResize />
    </MapContainer>
  )
}
