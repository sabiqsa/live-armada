import { QueryClientProvider } from '@tanstack/react-query'
import { lazy, Suspense, useState } from 'react'
import { RouterProvider } from 'react-router'
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary'
import { TopProgressBar } from '@/components/feedback/TopProgressBar'
import { createQueryClient } from './query-client'
import { router } from './router'

// Devtools hanya di-load saat development, tidak ikut ke bundle production
const ReactQueryDevtools = import.meta.env.DEV
  ? lazy(() =>
      import('@tanstack/react-query-devtools').then((m) => ({ default: m.ReactQueryDevtools })),
    )
  : () => null

export function App() {
  const [queryClient] = useState(createQueryClient)

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TopProgressBar />
        <RouterProvider router={router} />
        <Suspense fallback={null}>
          <ReactQueryDevtools initialIsOpen={false} />
        </Suspense>
      </QueryClientProvider>
    </ErrorBoundary>
  )
}
