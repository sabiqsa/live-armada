import { useState } from 'react'
import { useSimulatedProgress } from '@/hooks/useSimulatedProgress'
import styles from './CenteredProgress.module.scss'

interface CenteredProgressProps {
  active: boolean
  label: string
}

/**
 * Kartu progres di tengah area konten (di atas data lama yang diredupkan).
 * Persentase adalah estimasi (lihat useSimulatedProgress); 100% hanya saat data sudah tiba.
 * Parent harus `position: relative`.
 */
export function CenteredProgress({ active, label }: CenteredProgressProps) {
  const { percent, visible } = useSimulatedProgress(active)
  // Label dibekukan selama tahap "selesai" (100%), supaya teks tidak berganti tepat saat data tiba
  const [shownLabel, setShownLabel] = useState(label)
  if (active && label !== shownLabel) setShownLabel(label)

  if (!visible) return null

  return (
    <div className={styles.overlay}>
      <div
        className={styles.card}
        role="progressbar"
        aria-label={shownLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        data-done={!active}
      >
        <div className={styles.header}>
          <span className={styles.label}>{shownLabel}</span>
          <span className={styles.percent} aria-hidden>
            {percent}%
          </span>
        </div>
        <div className={styles.track}>
          <div className={styles.fill} style={{ width: `${percent}%` }} />
        </div>
      </div>
    </div>
  )
}
