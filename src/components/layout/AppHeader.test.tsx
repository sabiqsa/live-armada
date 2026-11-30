import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AppHeader } from './AppHeader'

describe('AppHeader', () => {
  it('landmark banner dengan nama aplikasi', () => {
    render(<AppHeader />)
    expect(screen.getByRole('banner')).toHaveTextContent('Live Armada')
  })
})
