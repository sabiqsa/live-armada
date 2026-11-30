import type { ReactNode } from 'react'
import type { IconType } from 'react-icons'

interface DetailSectionProps {
  title: string
  icon: IconType
  children: ReactNode
}

export function DetailSection({ title, icon: Icon, children }: DetailSectionProps) {
  return (
    <section className="border-t border-line pt-4 first:border-t-0 first:pt-0">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-bold text-brand-900">
        <Icon aria-hidden className="size-4 text-brand-600" />
        {title}
      </h3>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-3">{children}</dl>
    </section>
  )
}

interface DetailItemProps {
  label: string
  children: ReactNode
  /** Lebar penuh (2 kolom) untuk nilai panjang */
  wide?: boolean
}

export function DetailItem({ label, children, wide }: DetailItemProps) {
  return (
    <div className={wide ? 'col-span-2 min-w-0' : 'min-w-0'}>
      <dt className="text-xs text-ink-muted">{label}</dt>
      <dd className="mt-0.5 text-sm font-bold break-words text-ink">{children ?? '—'}</dd>
    </div>
  )
}
