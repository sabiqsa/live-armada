import { render, screen } from '@testing-library/react'
import { TbRoute } from 'react-icons/tb'
import { describe, expect, it } from 'vitest'
import { DetailItem, DetailSection } from './DetailSection'

describe('DetailSection & DetailItem', () => {
  it('judul bagian sebagai heading + pasangan label/nilai dalam <dl>', () => {
    render(
      <DetailSection title="Rute" icon={TbRoute}>
        <DetailItem label="Jenis">Bus</DetailItem>
        <DetailItem label="Trayek" wide>
          Woodlawn - Haymarket Station
        </DetailItem>
      </DetailSection>,
    )

    expect(screen.getByRole('heading', { name: 'Rute', level: 3 })).toBeInTheDocument()
    expect(screen.getByText('Jenis').tagName).toBe('DT')
    expect(screen.getByText('Bus').tagName).toBe('DD')
    // Item "wide" memakai lebar penuh (2 kolom)
    expect(screen.getByText('Trayek').parentElement).toHaveClass('col-span-2')
  })

  it('nilai kosong ditampilkan sebagai "—"', () => {
    render(<DetailItem label="Kecepatan">{null}</DetailItem>)
    expect(screen.getByText('—')).toBeInTheDocument()
  })
})
