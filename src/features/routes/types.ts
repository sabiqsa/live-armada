import type { RouteType } from '@/types/mbta'

export interface Route {
  id: string
  name: string
  longName: string | null
  color: string | null
  textColor: string | null
  type: RouteType | null
  /** Nama arah per direction_id, mis. Red Line: ["South", "North"] */
  directionNames: Array<string | null>
}

export interface RoutePage {
  items: Route[]
  nextOffset: number | undefined
}
