export interface TripRouteInfo {
  name: string
  /** Nama arah per direction_id, mis. rute 111: ["Outbound", "Inbound"] */
  directionNames: Array<string | null>
}

export interface Trip {
  id: string
  headsign: string | null
  name: string | null
  directionId: 0 | 1 | null
  routeId: string | null
  /** Ikut diambil lewat `include=route` di request trip yang sama */
  route: TripRouteInfo | null
  /** Jam berangkat dari halte pertama (ISO, dari /schedules). null jika tidak tersedia */
  departureTime: string | null
}

export interface TripPage {
  items: Trip[]
  nextOffset: number | undefined
}
