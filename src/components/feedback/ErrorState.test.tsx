import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/lib/http/api-error'
import { ErrorState } from './ErrorState'

describe('ErrorState', () => {
  it('menerjemahkan error ke pesan yang mudah dipahami', () => {
    render(<ErrorState error={new ApiError({ kind: 'network', message: 'x' })} />)
    expect(screen.getByRole('alert')).toHaveTextContent('Tidak dapat terhubung')
  })

  it('tombol coba lagi memanggil onRetry', async () => {
    const user = userEvent.setup()
    const onRetry = vi.fn()
    render(
      <ErrorState
        error={new ApiError({ kind: 'http', status: 503, message: 'x' })}
        onRetry={onRetry}
      />,
    )
    await user.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('tanpa onRetry → tidak ada tombol', () => {
    render(<ErrorState error={new Error('x')} />)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
