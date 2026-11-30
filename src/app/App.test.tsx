import { render, screen } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest'
import { server } from '@/test/msw/server'
import { App } from './App'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))
afterEach(() => server.resetHandlers())
afterAll(() => server.close())

describe('App', () => {
  it('memasang provider (React Query, router) dan merender halaman daftar', async () => {
    render(<App />)

    // (React Query Devtools juga merender <header> saat development, jadi cari lewat teks)
    expect(screen.getByText('Live Armada')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Daftar Kendaraan', level: 1 })).toBeInTheDocument()
    // Data datang lewat React Query → kendaraan pertama tampil
    expect(await screen.findByRole('heading', { name: 'v01' })).toBeInTheDocument()
  })
})
