import { TbArrowLeft, TbMapPinOff } from 'react-icons/tb'
import { Link, useLocation } from 'react-router'

/**
 * Untuk URL yang tidak dikenal (mis. /kendaraan/abc). Tanpa ini React Router menampilkan
 * halaman error bawaan untuk developer. Vercel mengarahkan semua path ke index.html,
 * jadi halaman ini yang terlihat oleh pengguna.
 */
export function NotFoundPage() {
  const { pathname } = useLocation()

  return (
    <section
      aria-labelledby="not-found-title"
      className="mx-auto flex max-w-md flex-col items-center gap-4 py-16 text-center"
    >
      <TbMapPinOff aria-hidden className="size-14 text-brand-600/60" />
      <div>
        <h1 id="not-found-title" className="text-2xl font-bold text-brand-900">
          Halaman tidak ditemukan
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          Alamat <code className="rounded bg-surface-alt px-1 break-all">{pathname}</code> tidak
          tersedia. Mungkin tautannya salah ketik atau halamannya sudah dipindahkan.
        </p>
      </div>
      <Link
        to="/"
        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-md bg-brand-600 px-4 text-sm font-bold text-white transition-colors hover:bg-brand-700"
      >
        <TbArrowLeft aria-hidden className="size-4" />
        Kembali ke daftar kendaraan
      </Link>
    </section>
  )
}
