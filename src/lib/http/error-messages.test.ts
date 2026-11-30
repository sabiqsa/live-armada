import { describe, expect, it } from 'vitest'
import { ApiError } from './api-error'
import { getErrorMessage } from './error-messages'

const http = (status: number, retryAfterMs?: number) =>
  new ApiError({ kind: 'http', status, retryAfterMs, message: `HTTP ${status}` })

describe('getErrorMessage', () => {
  it.each([
    [new ApiError({ kind: 'network', message: '' }), 'Tidak dapat terhubung'],
    [new ApiError({ kind: 'timeout', message: '' }), 'Server terlalu lama merespons'],
    [http(400), 'Permintaan tidak valid'],
    [http(403), 'Akses ditolak'],
    [http(404), 'Data tidak ditemukan'],
    [http(503), 'Server sedang bermasalah'],
    [new Error('boom'), 'Terjadi kesalahan'],
  ])('memetakan %o ke judul yang ramah', (error, title) => {
    expect(getErrorMessage(error).title).toBe(title)
  })

  it('menampilkan sisa waktu tunggu saat 429', () => {
    expect(getErrorMessage(http(429, 12_300)).description).toContain('13 detik')
    expect(getErrorMessage(http(429)).description).toContain('Tunggu sebentar')
  })
})
