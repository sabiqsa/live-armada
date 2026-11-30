import { ApiError } from './api-error'

const BASE_URL = (import.meta.env.VITE_MBTA_API_BASE_URL || 'https://api-v3.mbta.com').replace(
  /\/$/,
  '',
)
const API_KEY = import.meta.env.VITE_MBTA_API_KEY
const DEFAULT_TIMEOUT_MS = 15_000

type Primitive = string | number | boolean
export type QueryValue = Primitive | readonly Primitive[] | null | undefined
export type QueryParams = Record<string, QueryValue>

/**
 * Bangun URL lengkap. Nilai kosong (undefined/null/''/[]) dibuang,
 * array digabung pakai koma sesuai konvensi MBTA (`filter[route]=Red,Orange`).
 */
export function buildUrl(path: string, params: QueryParams = {}, baseUrl = BASE_URL): string {
  const url = new URL(path.startsWith('/') ? path : `/${path}`, `${baseUrl}/`)

  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length === 0) continue
      url.searchParams.set(key, value.join(','))
    } else {
      url.searchParams.set(key, String(value))
    }
  }

  return url.toString()
}

/** `x-ratelimit-reset` berisi epoch detik (UTC). */
function parseRetryAfter(headers: Headers, now = Date.now()): number | undefined {
  const reset = Number(headers.get('x-ratelimit-reset'))
  if (!Number.isFinite(reset) || reset <= 0) return undefined
  return Math.max(0, reset * 1000 - now)
}

interface JsonApiErrorBody {
  errors?: Array<{ code?: string; detail?: string; title?: string }>
}

async function toHttpError(response: Response): Promise<ApiError> {
  let code: string | undefined
  let detail: string | undefined
  try {
    const body = (await response.json()) as JsonApiErrorBody
    const first = body.errors?.[0]
    code = first?.code
    detail = first?.detail ?? first?.title
  } catch {
    // body bukan JSON: abaikan, status code sudah cukup
  }

  return new ApiError({
    kind: 'http',
    status: response.status,
    code,
    detail,
    retryAfterMs: response.status === 429 ? parseRetryAfter(response.headers) : undefined,
    message: `HTTP ${response.status}${detail ? `: ${detail}` : ''}`,
  })
}

export interface ApiGetOptions {
  params?: QueryParams
  /** Signal dari React Query, supaya request dibatalkan saat query tidak dipakai lagi */
  signal?: AbortSignal
  timeoutMs?: number
}

export async function apiGet<T>(path: string, options: ApiGetOptions = {}): Promise<T> {
  const { params, signal, timeoutMs = DEFAULT_TIMEOUT_MS } = options
  const timeoutSignal = AbortSignal.timeout(timeoutMs)
  const combinedSignal = signal ? AbortSignal.any([signal, timeoutSignal]) : timeoutSignal

  // API key dikirim lewat query `api_key` (didukung MBTA), bukan header `x-api-key`:
  // header custom memicu CORS preflight sehingga tiap request jadi dua kali.
  const query: QueryParams = API_KEY ? { ...params, api_key: API_KEY } : { ...params }

  let response: Response
  try {
    response = await fetch(buildUrl(path, query), {
      headers: { Accept: 'application/vnd.api+json' },
      signal: combinedSignal,
    })
  } catch (error) {
    // Dibatalkan oleh React Query → lempar apa adanya, bukan error untuk user
    if (signal?.aborted) throw error
    if (timeoutSignal.aborted) {
      throw new ApiError({ kind: 'timeout', message: 'Request timeout', cause: error })
    }
    throw new ApiError({ kind: 'network', message: 'Network error', cause: error })
  }

  if (!response.ok) throw await toHttpError(response)

  try {
    return (await response.json()) as T
  } catch (error) {
    throw new ApiError({
      kind: 'parse',
      status: response.status,
      message: 'Invalid JSON response',
      cause: error,
    })
  }
}
