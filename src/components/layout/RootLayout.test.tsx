import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { RootLayout } from './RootLayout'

describe('RootLayout', () => {
  it('header + halaman anak di dalam main', () => {
    const router = createMemoryRouter([
      { path: '/', element: <RootLayout />, children: [{ index: true, element: <h1>Anak</h1> }] },
    ])
    render(<RouterProvider router={router} />)

    expect(screen.getByRole('banner')).toHaveTextContent('Live Armada')
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { name: 'Anak' }))
  })
})
