import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Skeleton } from './Skeleton'

describe('Skeleton', () => {
  it('dekoratif (aria-hidden) dan menerima ukuran lewat className', () => {
    const { container } = render(<Skeleton className="h-8 w-24" />)
    const el = container.firstElementChild
    expect(el).toHaveAttribute('aria-hidden', 'true')
    expect(el).toHaveClass('animate-pulse', 'h-8', 'w-24')
  })
})
