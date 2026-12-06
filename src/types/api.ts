/**
 * Transport-level contract shared by every endpoint: list queries, pagination and errors.
 * See docs/API.md for the HTTP conventions these map to.
 */

export type SortDirection = 'asc' | 'desc'

export interface SortParam<TField extends string = string> {
  field: TField
  direction: SortDirection
}

/** Query for any list endpoint. Maps to `?q=&page=&pageSize=&sort=field:dir&<filters>`. */
export interface ListParams<
  TFilters = Record<string, unknown>,
  TSortField extends string = string,
> {
  /** Free-text search. */
  q?: string
  /** 1-based page number. */
  page?: number
  pageSize?: number
  sort?: SortParam<TSortField>
  filters?: TFilters
}

export interface PageMeta {
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
}

export interface Paginated<T> {
  items: T[]
  meta: PageMeta
}

/**
 * Error codes the API returns in `error.code`. The UI branches on these, never on message text.
 * Add new codes here and in docs/API.md together.
 */
export type ApiErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'SLOTS_UNAVAILABLE'
  | 'HOLD_EXPIRED'
  | 'EMAIL_NOT_VERIFIED'
  | 'ACCOUNT_SUSPENDED'
  | 'TOKEN_INVALID'
  | 'RATE_LIMITED'
  | 'SERVER_ERROR'
  | 'NETWORK_ERROR'
  | 'TIMEOUT'

/** Error body returned by the API: `{ "error": ApiErrorBody }`. */
export interface ApiErrorBody {
  code: ApiErrorCode
  message: string
  /** Field-level messages for VALIDATION_ERROR, keyed by field path. */
  fieldErrors?: Record<string, string>
  requestId?: string
}
