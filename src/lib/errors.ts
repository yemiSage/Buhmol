import type { ApiErrorBody, ApiErrorCode } from '@/types/api'

/**
 * The only error type services throw. Mock and HTTP implementations both produce it, so screens
 * handle failures the same way whichever backend is active.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: ApiErrorCode
  readonly fieldErrors: Record<string, string>
  readonly requestId: string | undefined

  constructor(status: number, body: ApiErrorBody) {
    super(body.message)
    this.name = 'ApiError'
    this.status = status
    this.code = body.code
    this.fieldErrors = body.fieldErrors ?? {}
    this.requestId = body.requestId
  }

  get isValidation() {
    return this.code === 'VALIDATION_ERROR'
  }

  /** Worth offering a "Try again" button. */
  get isRetryable() {
    return ['SERVER_ERROR', 'NETWORK_ERROR', 'TIMEOUT', 'RATE_LIMITED'].includes(this.code)
  }
}

const statusByCode: Record<ApiErrorCode, number> = {
  VALIDATION_ERROR: 422,
  UNAUTHENTICATED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  SLOTS_UNAVAILABLE: 409,
  HOLD_EXPIRED: 410,
  EMAIL_NOT_VERIFIED: 403,
  ACCOUNT_SUSPENDED: 403,
  TOKEN_INVALID: 410,
  RATE_LIMITED: 429,
  SERVER_ERROR: 500,
  NETWORK_ERROR: 0,
  TIMEOUT: 0,
}

export function apiError(
  code: ApiErrorCode,
  message: string,
  fieldErrors?: Record<string, string>,
): ApiError {
  return new ApiError(statusByCode[code], { code, message, fieldErrors })
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

/** Plain-English messages for codes whose server text shouldn't be shown as-is. */
const friendlyMessages: Partial<Record<ApiErrorCode, string>> = {
  NETWORK_ERROR: "We couldn't reach Buhmol. Check your connection and try again.",
  TIMEOUT: 'This is taking longer than usual. Try again in a moment.',
  SERVER_ERROR: 'Something went wrong on our side. Try again in a moment.',
  RATE_LIMITED: 'Too many attempts. Wait a minute, then try again.',
  UNAUTHENTICATED: 'Your session has ended. Sign in again to continue.',
  FORBIDDEN: "You don't have access to this.",
  TOKEN_INVALID: 'This link has expired or was already used. Ask for a new one.',
}

/** The message to show a person for any thrown value. */
export function toUserMessage(error: unknown): string {
  if (isApiError(error)) return friendlyMessages[error.code] ?? error.message
  return friendlyMessages.SERVER_ERROR!
}
