import type { VehicleStatus } from '@/types/mbta'
import { cn } from '@/utils/cn'
import { getStatusMeta } from '../utils/status-map'

interface StatusBadgeProps {
  status: VehicleStatus | null
  className?: string
}

/**
 * Status selalu tampil sebagai ikon + teks + warna (tidak hanya warna).
 * Nilai asli dari API (`current_status`, mis. STOPPED_AT) ada di tooltip;
 * tabel mapping lengkap ada di README.
 */
export function StatusBadge({ status, className }: StatusBadgeProps) {
  const meta = getStatusMeta(status)
  const Icon = meta.icon

  return (
    <span
      title={status ? `Status API: ${status}` : 'Status tidak dikirim oleh API'}
      data-status={status ?? undefined}
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold',
        meta.className,
        className,
      )}
    >
      <Icon aria-hidden className="size-3.5" />
      {meta.label}
    </span>
  )
}
