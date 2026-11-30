import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { PageContainer } from './PageContainer'

describe('PageContainer', () => {
  it('membungkus konten dalam landmark main', () => {
    render(
      <PageContainer>
        <p>Isi halaman</p>
      </PageContainer>,
    )
    expect(screen.getByRole('main')).toHaveTextContent('Isi halaman')
  })
})
