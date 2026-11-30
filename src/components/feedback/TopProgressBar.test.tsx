import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TopProgressBar } from './TopProgressBar'

function SlowQuery({ promise }: { promise: Promise<string> }) {
  useQuery({ queryKey: ['slow'], queryFn: () => promise })
  return null
}

describe('TopProgressBar', () => {
  it('aktif selama ada query fetching, lalu nonaktif', async () => {
    let resolve!: (v: string) => void
    const promise = new Promise<string>((r) => (resolve = r))

    render(
      <QueryClientProvider client={new QueryClient()}>
        <TopProgressBar />
        <SlowQuery promise={promise} />
      </QueryClientProvider>,
    )

    const bar = screen.getByRole('progressbar', { hidden: true })
    await waitFor(() => expect(bar).toHaveAttribute('data-visible', 'true'))

    resolve('ok')
    await waitFor(() => expect(bar).toHaveAttribute('data-visible', 'false'))
  })
})
