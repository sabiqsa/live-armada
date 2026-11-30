import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RouteErrorPage } from './RouteErrorPage'

function Broken(): never {
  throw new Error('render gagal')
}

beforeEach(() => vi.spyOn(console, 'error').mockImplementation(() => {}))
afterEach(() => vi.restoreAllMocks())

describe('RouteErrorPage', () => {
  it('error saat render → header + pesan ramah + coba lagi (bukan halaman developer)', () => {
    const router = createMemoryRouter([
      { path: '/', element: <Broken />, errorElement: <RouteErrorPage /> },
    ])
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('banner')).toHaveTextContent('Live Armada')
    expect(screen.getByRole('alert')).toHaveTextContent('Terjadi kesalahan')
    expect(screen.getByRole('button', { name: 'Coba lagi' })).toBeInTheDocument()
    expect(screen.queryByText(/Unexpected Application Error/)).not.toBeInTheDocument()
  })
})
