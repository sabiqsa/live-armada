import { TbClockExclamation } from 'react-icons/tb'
import { STALE_AFTER_MS } from '@/utils/format'

/**
 * Penanda kendaraan yang posisinya tidak diperbarui lebih dari 10 menit
 * (mis. kendaraan parkir di depo atau GPS mati). Ikon + teks, tidak hanya warna.
 */
export function StaleBadge() {
  const minutes = STALE_AFTER_MS / 60_000
  return (
    <span
      title={`Posisi tidak diperbarui lebih dari ${minutes} menit`}
      className="inline-flex items-center gap-1 rounded-full bg-status-incoming-bg px-2 py-0.5 text-xs font-bold text-status-incoming"
    >
      <TbClockExclamation aria-hidden className="size-3.5" />
      Data lama
    </span>
  )
}
