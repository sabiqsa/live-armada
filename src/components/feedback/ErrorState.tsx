import { TbAlertTriangle, TbRefresh } from 'react-icons/tb'
import { Button } from '@/components/ui/Button'
import { getErrorMessage } from '@/lib/http/error-messages'
import { cn } from '@/utils/cn'

interface ErrorStateProps {
  error: unknown
  onRetry?: () => void
  className?: string
}

export function ErrorState({ error, onRetry, className }: ErrorStateProps) {
  const { title, description } = getErrorMessage(error)

  return (
    <div
      role="alert"
      className={cn(
        'flex flex-col items-center gap-3 rounded-card border border-danger/20 bg-danger-bg px-6 py-10 text-center',
        className,
      )}
    >
      <TbAlertTriangle aria-hidden className="size-8 text-danger" />
      <div>
        <p className="font-bold text-ink">{title}</p>
        <p className="mt-1 text-sm text-ink-muted">{description}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" onClick={onRetry}>
          <TbRefresh aria-hidden /> Coba lagi
        </Button>
      )}
    </div>
  )
}
