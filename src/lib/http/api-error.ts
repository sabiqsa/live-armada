export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'parse'

interface ApiErrorInit {
  kind: ApiErrorKind
  message: string
  status?: number
  /** Kode/detail dari body JSON:API `errors[0]`, jika ada */
  code?: string
  detail?: string
  /** Untuk 429: sisa waktu sampai rate limit di-reset */
  retryAfterMs?: number
  cause?: unknown
}

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number
  readonly code?: string
  readonly detail?: string
  readonly retryAfterMs?: number

  constructor(init: ApiErrorInit) {
    super(init.message, { cause: init.cause })
    this.name = 'ApiError'
    this.kind = init.kind
    this.status = init.status
    this.code = init.code
    this.detail = init.detail
    this.retryAfterMs = init.retryAfterMs
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}
