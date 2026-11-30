import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'
import { TbBusOff } from 'react-icons/tb'

interface EmptyStateProps {
  title: string
  description?: string
  icon?: IconType
  action?: ReactNode
}

export function EmptyState({ title, description, icon: Icon = TbBusOff, action }: EmptyStateProps) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-card border border-dashed border-line bg-card px-6 py-12 text-center"
    >
      <Icon aria-hidden className="size-10 text-brand-600/60" />
      <div>
        <p className="font-bold text-ink">{title}</p>
        {description && <p className="mt-1 text-sm text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  )
}
