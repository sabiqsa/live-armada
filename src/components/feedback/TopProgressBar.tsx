import { useIsFetching } from '@tanstack/react-query'
import { ProgressBar } from '@/components/ui/ProgressBar'

/** Progress bar global di atas halaman, aktif selama ada query yang sedang fetching. */
export function TopProgressBar() {
  return <ProgressBar active={useIsFetching() > 0} fixedTop />
}
