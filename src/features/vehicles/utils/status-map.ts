import type { IconType } from 'react-icons'
import { TbArrowRight, TbClockHour3, TbHelpCircle, TbMapPinFilled } from 'react-icons/tb'
import type { VehicleStatus } from '@/types/mbta'

export interface StatusMeta {
  /** Label singkat untuk badge */
  label: string
  /** Kalimat lengkap, dipakai di detail ("Berhenti di <stop>") */
  phrase: string
  icon: IconType
  /** Kelas warna badge (teks + background) */
  className: string
}

const STATUS_META: Record<VehicleStatus, StatusMeta> = {
  IN_TRANSIT_TO: {
    label: 'Dalam perjalanan',
    phrase: 'Menuju',
    icon: TbArrowRight,
    className: 'bg-status-transit-bg text-status-transit',
  },
  STOPPED_AT: {
    label: 'Berhenti',
    phrase: 'Berhenti di',
    icon: TbMapPinFilled,
    className: 'bg-status-stopped-bg text-status-stopped',
  },
  INCOMING_AT: {
    label: 'Segera tiba',
    phrase: 'Segera tiba di',
    icon: TbClockHour3,
    className: 'bg-status-incoming-bg text-status-incoming',
  },
}

const UNKNOWN_STATUS: StatusMeta = {
  label: 'Tidak diketahui',
  phrase: 'Status tidak diketahui',
  icon: TbHelpCircle,
  className: 'bg-surface-alt text-ink-muted',
}

export function getStatusMeta(status: VehicleStatus | null | undefined): StatusMeta {
  return (status && STATUS_META[status]) || UNKNOWN_STATUS
}
