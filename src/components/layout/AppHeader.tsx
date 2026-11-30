import { TbBus } from 'react-icons/tb'

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 bg-brand-900 text-white">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <TbBus aria-hidden className="size-6" />
        <span className="text-lg font-bold tracking-tight">Live Armada</span>
      </div>
    </header>
  )
}
