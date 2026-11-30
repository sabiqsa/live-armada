import { useRouteError } from 'react-router'
import { ErrorState } from '@/components/feedback/ErrorState'
import { AppHeader } from '@/components/layout/AppHeader'
import { PageContainer } from '@/components/layout/PageContainer'

/**
 * Error saat merender halaman (bukan error fetch; itu ditangani per-query).
 * Menggantikan halaman error bawaan React Router yang ditujukan untuk developer.
 */
export function RouteErrorPage() {
  const error = useRouteError()
  if (import.meta.env.DEV) console.error('[RouteErrorPage]', error)

  return (
    <>
      <AppHeader />
      <PageContainer>
        <div className="mx-auto max-w-lg pt-10">
          <ErrorState error={error} onRetry={() => window.location.reload()} />
        </div>
      </PageContainer>
    </>
  )
}
