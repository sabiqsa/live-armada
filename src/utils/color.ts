/** Utilitas kontras warna sesuai rumus WCAG 2.x. Input hex tanpa/dengan '#'. */

function parseHex(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '')
  const full = clean.length === 3 ? [...clean].map((c) => c + c).join('') : clean
  if (!/^[0-9a-f]{6}$/i.test(full)) return null
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as [number, number, number]
}

function luminance([r, g, b]: [number, number, number]): number {
  const [R, G, B] = [r, g, b].map((v) => {
    const c = v / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  }) as [number, number, number]
  return 0.2126 * R + 0.7152 * G + 0.0722 * B
}

export function contrastRatio(a: string, b: string): number | null {
  const ca = parseHex(a)
  const cb = parseHex(b)
  if (!ca || !cb) return null
  const [l1, l2] = [luminance(ca), luminance(cb)].sort((x, y) => y - x) as [number, number]
  return (l1 + 0.05) / (l2 + 0.05)
}

const AA_NORMAL_TEXT = 4.5

/**
 * Warna teks yang terbaca di atas `background`.
 * Pakai warna pilihan (mis. text_color resmi rute) jika kontrasnya lolos AA;
 * jika tidak, pilih hitam atau putih mana yang kontrasnya lebih tinggi.
 * Contoh: Orange Line MBTA (#ED8B00 + teks putih = 2.5:1) → teks hitam (8.3:1).
 */
export function readableTextColor(background: string, preferred?: string | null): string {
  if (preferred) {
    const ratio = contrastRatio(background, preferred)
    if (ratio !== null && ratio >= AA_NORMAL_TEXT) return `#${preferred.replace('#', '')}`
  }
  const black = contrastRatio(background, '000000') ?? 0
  const white = contrastRatio(background, 'ffffff') ?? 0
  return black >= white ? '#000000' : '#ffffff'
}
