import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from './api-error'
import { apiGet, buildUrl } from './client'

const BASE = 'https://api.test'

describe('buildUrl', () => {
  it('menggabungkan array dengan koma dan membuang nilai kosong', () => {
    const url = new URL(
      buildUrl(
        '/vehicles',
        {
          'filter[route]': ['Red', 'Orange'],
          'filter[trip]': [],
          'page[limit]': 12,
          include: undefined,
          sort: '',
          foo: null,
        },
        BASE,
      ),
    )
    expect(url.pathname).toBe('/vehicles')
    expect(url.searchParams.get('filter[route]')).toBe('Red,Orange')
    expect(url.searchParams.get('page[limit]')).toBe('12')
    expect([...url.searchParams.keys()]).toEqual(['filter[route]', 'page[limit]'])
  })
})

describe('apiGet', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  const stubFetch = (impl: () => Promise<Response>) => vi.stubGlobal('fetch', vi.fn(impl))

  it('mengembalikan body JSON saat sukses', async () => {
    stubFetch(async () => Response.json({ data: [] }))
    await expect(apiGet('/vehicles')).resolves.toEqual({ data: [] })
  })

  it('membungkus error HTTP + detail JSON:API', async () => {
    stubFetch(async () =>
      Response.json(
        { errors: [{ code: 'bad_request', detail: 'Invalid filter' }] },
        { status: 400 },
      ),
    )
    const error = await apiGet('/trips').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({
      kind: 'http',
      status: 400,
      code: 'bad_request',
      detail: 'Invalid filter',
    })
  })

  it('menghitung retryAfterMs dari x-ratelimit-reset saat 429', async () => {
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date('2026-01-01T00:00:00Z'))
    const resetEpochSec = Date.now() / 1000 + 42
    stubFetch(
      async () =>
        new Response('rate limited', {
          status: 429,
          headers: { 'x-ratelimit-reset': String(resetEpochSec) },
        }),
    )
    const error = await apiGet('/vehicles').catch((e: unknown) => e)
    expect(error).toMatchObject({ kind: 'http', status: 429, retryAfterMs: 42_000 })
  })

  it('menandai error jaringan sebagai kind "network"', async () => {
    stubFetch(async () => {
      throw new TypeError('Failed to fetch')
    })
    await expect(apiGet('/vehicles')).rejects.toMatchObject({ kind: 'network' })
  })

  it('menandai request yang melebihi batas waktu sebagai kind "timeout"', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(init.signal?.reason))
          }),
      ),
    )
    await expect(apiGet('/vehicles', { timeoutMs: 10 })).rejects.toMatchObject({ kind: 'timeout' })
  })

  it('meneruskan pembatalan dari React Query apa adanya (bukan ApiError)', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(
        (_url: string, init: RequestInit) =>
          new Promise((_resolve, reject) => {
            init.signal?.addEventListener('abort', () => reject(init.signal?.reason))
          }),
      ),
    )
    const controller = new AbortController()
    const promise = apiGet('/vehicles', { signal: controller.signal })
    controller.abort()
    const error = await promise.catch((e: unknown) => e)
    expect(error).not.toBeInstanceOf(ApiError)
  })
})
