import { describe, expect, it } from 'vitest'
import { ApiError } from '@/lib/http/api-error'
import { retryDelay, shouldRetry } from './query-client'

const http = (status: number, retryAfterMs?: number) =>
  new ApiError({ kind: 'http', status, retryAfterMs, message: '' })

describe('shouldRetry', () => {
  it('tidak retry untuk 4xx (kecuali 429)', () => {
    expect(shouldRetry(0, http(400))).toBe(false)
    expect(shouldRetry(0, http(404))).toBe(false)
  })

  it('429: retry sekali hanya jika waktu reset diketahui', () => {
    expect(shouldRetry(0, http(429, 5000))).toBe(true)
    expect(shouldRetry(1, http(429, 5000))).toBe(false)
    // Di browser header x-ratelimit-* tidak ter-expose (CORS) → jangan retry buta
    expect(shouldRetry(0, http(429))).toBe(false)
  })

  it('retry maksimal 2x untuk jaringan & 5xx', () => {
    expect(shouldRetry(1, http(503))).toBe(true)
    expect(shouldRetry(2, http(503))).toBe(false)
    expect(shouldRetry(1, new ApiError({ kind: 'network', message: '' }))).toBe(true)
  })
})

describe('retryDelay', () => {
  it('mengikuti retryAfterMs dari server (maks 30 detik)', () => {
    expect(retryDelay(0, http(429, 5000))).toBe(5000)
    expect(retryDelay(0, http(429, 90_000))).toBe(30_000)
  })

  it('exponential backoff untuk error lain', () => {
    expect(retryDelay(0, http(503))).toBe(1000)
    expect(retryDelay(2, http(503))).toBe(4000)
    expect(retryDelay(10, http(503))).toBe(8000)
  })
})
