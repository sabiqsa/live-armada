import { isApiError } from './api-error'

export interface FriendlyError {
  title: string
  description: string
}

function formatSeconds(ms: number): string {
  return `${Math.max(1, Math.ceil(ms / 1000))} detik`
}

/** Ubah error apa pun jadi pesan yang bisa dipahami pengguna awam. */
export function getErrorMessage(error: unknown): FriendlyError {
  if (isApiError(error)) {
    switch (error.kind) {
      case 'network':
        return {
          title: 'Tidak dapat terhubung',
          description:
            'Koneksi internet terputus atau server tidak dapat dijangkau. Periksa jaringan Anda lalu coba lagi.',
        }
      case 'timeout':
        return {
          title: 'Server terlalu lama merespons',
          description: 'Permintaan melebihi batas waktu. Silakan coba lagi.',
        }
      case 'parse':
        return {
          title: 'Data tidak dapat dibaca',
          description:
            'Server mengirim data dengan format yang tidak dikenali. Coba lagi beberapa saat lagi.',
        }
      case 'http':
        return httpMessage(error.status, error.retryAfterMs)
    }
  }

  return {
    title: 'Terjadi kesalahan',
    description: 'Ada masalah yang tidak terduga. Muat ulang halaman atau coba lagi.',
  }
}

function httpMessage(status: number | undefined, retryAfterMs: number | undefined): FriendlyError {
  if (status === 400) {
    return {
      title: 'Permintaan tidak valid',
      description: 'Kombinasi filter tidak didukung. Ubah atau reset filter lalu coba lagi.',
    }
  }
  if (status === 403) {
    return {
      title: 'Akses ditolak',
      description: 'API key tidak valid. Periksa konfigurasi VITE_MBTA_API_KEY.',
    }
  }
  if (status === 404) {
    return {
      title: 'Data tidak ditemukan',
      description: 'Kendaraan mungkin sudah tidak beroperasi atau datanya telah dihapus.',
    }
  }
  if (status === 429) {
    return {
      title: 'Terlalu banyak permintaan',
      description:
        retryAfterMs !== undefined
          ? `Batas permintaan tercapai. Coba lagi dalam ${formatSeconds(retryAfterMs)}.`
          : 'Batas permintaan tercapai. Tunggu sebentar lalu coba lagi.',
    }
  }
  if (status !== undefined && status >= 500) {
    return {
      title: 'Server sedang bermasalah',
      description: 'Layanan data kendaraan sedang mengalami gangguan. Coba beberapa saat lagi.',
    }
  }
  return {
    title: 'Gagal memuat data',
    description: `Server mengembalikan kode ${status ?? 'tidak dikenal'}. Silakan coba lagi.`,
  }
}
