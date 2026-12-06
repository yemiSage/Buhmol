import { env } from '@/config/env'
import { ApiError, apiError } from '@/lib/errors'
import type { ApiErrorBody, ListParams } from '@/types/api'

/**
 * The one place the app talks HTTP. Every request:
 *   - sends and expects JSON
 *   - includes cookies (session auth, TBC with the backend developer)
 *   - times out after 20s
 *   - turns any failure into an ApiError with the codes in docs/API.md
 */
const DEFAULT_TIMEOUT_MS = 20_000

type Query = Record<string, string | number | boolean | string[] | undefined | null>

interface RequestOptions {
  query?: Query
  body?: unknown
  signal?: AbortSignal
  timeoutMs?: number
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${env.apiBaseUrl}${path}`)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value === undefined || value === null || value === '') continue
    if (Array.isArray(value)) {
      if (value.length) url.searchParams.set(key, value.join(','))
    } else {
      url.searchParams.set(key, String(value))
    }
  }
  return url.toString()
}

/** ListParams -> `?q=&page=&pageSize=&sort=field:dir&status=a,b` (docs/API.md, Lists). */
export function listQuery(params: ListParams<object> = {}): Query {
  return {
    q: params.q,
    page: params.page,
    pageSize: params.pageSize,
    sort: params.sort ? `${params.sort.field}:${params.sort.direction}` : undefined,
    ...(params.filters as Query | undefined),
  }
}

export async function request<T>(
  method: string,
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const controller = new AbortController()
  const timeout = setTimeout(
    () => controller.abort('timeout'),
    options.timeoutMs ?? DEFAULT_TIMEOUT_MS,
  )
  options.signal?.addEventListener('abort', () => controller.abort(options.signal?.reason))

  let response: Response
  try {
    response = await fetch(buildUrl(path, options.query), {
      method,
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        ...(options.body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    })
  } catch {
    throw controller.signal.reason === 'timeout'
      ? apiError('TIMEOUT', 'The request timed out.')
      : apiError('NETWORK_ERROR', 'Network request failed.')
  } finally {
    clearTimeout(timeout)
  }

  if (response.status === 204) return undefined as T

  const payload = await response.json().catch(() => null)

  if (!response.ok) {
    const body = (payload as { error?: ApiErrorBody } | null)?.error
    throw new ApiError(
      response.status,
      body ?? { code: 'SERVER_ERROR', message: response.statusText },
    )
  }

  return payload as T
}

export const http = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('POST', path, { ...options, body }),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>('PATCH', path, { ...options, body }),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, options),
}
