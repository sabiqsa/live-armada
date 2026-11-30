import { useCallback } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'

const PARAM = 'vehicle'

interface OpenedFromList {
  openedFromList?: boolean
}

/**
 * Kendaraan yang sedang dibuka di popup, disimpan di URL (`?vehicle=<id>`):
 * - link detail bisa dibagikan / di-refresh,
 * - tombol Back browser menutup popup.
 */
export function useSelectedVehicleParam() {
  const [searchParams, setSearchParams] = useSearchParams()
  const location = useLocation()
  const navigate = useNavigate()
  const selectedId = searchParams.get(PARAM)

  const open = useCallback(
    (id: string) => {
      setSearchParams(
        (prev) => {
          const params = new URLSearchParams(prev)
          params.set(PARAM, id)
          return params
        },
        { state: { openedFromList: true } satisfies OpenedFromList },
      )
    },
    [setSearchParams],
  )

  const close = useCallback(() => {
    // Dibuka dari daftar → kembali di history (Back setelahnya tidak membuka popup lagi).
    // Dibuka langsung dari link → cukup hapus param tanpa menambah history.
    if ((location.state as OpenedFromList | null)?.openedFromList) {
      navigate(-1)
      return
    }
    setSearchParams(
      (prev) => {
        const params = new URLSearchParams(prev)
        params.delete(PARAM)
        return params
      },
      { replace: true },
    )
  }, [location.state, navigate, setSearchParams])

  return { selectedId, open, close }
}
