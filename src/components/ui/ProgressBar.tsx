import { cn } from '@/utils/cn'
import styles from './ProgressBar.module.scss'

interface ProgressBarProps {
  active: boolean
  label?: string
  /** true = menempel di atas viewport (global) */
  fixedTop?: boolean
  className?: string
}

/**
 * Progress bar indeterminate untuk indikator loading.
 * Muncul seketika dan tetap terlihat sebentar setelah selesai (CSS), jadi request cepat pun terlihat.
 */
export function ProgressBar({
  active,
  label = 'Memuat data',
  fixedTop,
  className,
}: ProgressBarProps) {
  return (
    <div
      className={cn(styles.track, fixedTop && styles.fixedTop, className)}
      data-visible={active}
      role="progressbar"
      aria-label={label}
      aria-hidden={!active}
    >
      <div className={styles.bar} />
    </div>
  )
}
