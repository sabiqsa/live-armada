import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

describe('Button', () => {
  it('default type="button" (tidak men-submit form tanpa sengaja)', () => {
    render(<Button>Simpan</Button>)
    expect(screen.getByRole('button', { name: 'Simpan' })).toHaveAttribute('type', 'button')
  })

  it('memanggil onClick, dan tidak saat disabled', async () => {
    const user = userEvent.setup()
    const onClick = vi.fn()
    const { rerender } = render(<Button onClick={onClick}>Reset</Button>)
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)

    rerender(
      <Button onClick={onClick} disabled>
        Reset
      </Button>,
    )
    await user.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('variant mengubah kelas, className tambahan ikut dipasang', () => {
    render(
      <Button variant="secondary" className="extra">
        Filter
      </Button>,
    )
    const button = screen.getByRole('button')
    expect(button).toHaveClass('border', 'extra')
    expect(button).not.toHaveClass('bg-brand-600')
  })
})
