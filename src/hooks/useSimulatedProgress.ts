import { useEffect, useState } from 'react'

const TICK_MS = 80
/** Batas atas selama menunggu: tidak pernah menyentuh 100% sebelum data benar-benar datang */
const CEILING = 90
/** Konstanta waktu kurva: ~63% dari CEILING tercapai dalam waktu ini */
const TIME_CONSTANT_MS = 500
/** Lama bar 100% tetap terlihat sebelum disembunyikan */
const FINISH_HOLD_MS = 350

/**
 * Persentase progres ESTIMASI untuk request yang ukurannya tidak diketahui (pola NProgress).
 *
 * fetch() tidak memberi progres untuk respons kecil seperti ini, jadi angka disimulasikan:
 * naik cepat lalu melambat mendekati 90% (kurva eksponensial dari waktu berjalan),
 * dan baru melompat ke 100% saat `active` menjadi false (data sudah tiba).
 */
export function useSimulatedProgress(active: boolean) {
  const [percent, setPercent] = useState(active ? 0 : 100)
  const [visible, setVisible] = useState(active)
  const [prevActive, setPrevActive] = useState(active)

  // Reset saat status berubah, dihitung saat render (pola resmi React untuk state turunan)
  if (active !== prevActive) {
    setPrevActive(active)
    setPercent(active ? 0 : 100)
    setVisible(true)
  }

  // Selama aktif: naikkan persen mengikuti waktu berjalan
  useEffect(() => {
    if (!active) return
    const startedAt = performance.now()
    const id = window.setInterval(() => {
      const elapsed = performance.now() - startedAt
      setPercent(CEILING * (1 - Math.exp(-elapsed / TIME_CONSTANT_MS)))
    }, TICK_MS)
    return () => window.clearInterval(id)
  }, [active])

  // Setelah selesai: tahan di 100% sebentar, lalu sembunyikan
  useEffect(() => {
    if (active || !visible) return
    const id = window.setTimeout(() => setVisible(false), FINISH_HOLD_MS)
    return () => window.clearTimeout(id)
  }, [active, visible])

  return { percent: Math.round(percent), visible }
}
