import { currentLanguage, t, type Message } from '@/shared/i18n'

import { API_ERRORS_ES } from './api-errors-es'

// The API answers in English: in Spanish an error reads by its code, or else by its status
const STATUS_MESSAGES: Partial<Record<number, Message>> = {
  403: 'You can’t do this.',
  404: 'That is no longer there. Reload the page.',
  409: 'Something changed meanwhile. Reload the page and try again.',
  422: 'Check what you wrote and try again.',
  429: 'Too many tries. Wait a moment.',
  503: 'An outside service isn’t answering. Try again in a few minutes.',
}

function messageFor(status: number, code: string | null, detail: unknown) {
  const failed = () => t('Request failed with status {status}', { status })
  if (currentLanguage() === 'en') return typeof detail === 'string' ? detail : failed()
  const byStatus = STATUS_MESSAGES[status]
  return API_ERRORS_ES[code ?? ''] ?? (byStatus ? t(byStatus) : failed())
}

// FastAPI validation error item (422 from request parsing, before any use case runs)
interface ValidationIssue {
  loc: (string | number)[]
  msg: string
  type: string
}

// Every non-2xx response becomes an ApiError.
// Domain errors arrive as { detail: string, error: 'IntentionNotFoundError' };
// request validation errors as { detail: ValidationIssue[] }.
export class ApiError extends Error {
  readonly status: number
  readonly code: string | null
  readonly issues: ValidationIssue[]

  constructor(status: number, body: unknown) {
    const detail = isRecord(body) ? body.detail : undefined
    const code = isRecord(body) && typeof body.error === 'string' ? body.error : null
    super(messageFor(status, code, detail))
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.issues = Array.isArray(detail) ? (detail as ValidationIssue[]) : []
  }

  // No session, or it ended: sign in again
  get isUnauthorized() {
    return this.status === 401
  }

  get isNotFound() {
    return this.status === 404
  }

  get isConflict() {
    return this.status === 409
  }

  get isUnprocessable() {
    return this.status === 422
  }

  // An upstream service failed (for example Meta), not the request: retrying may work
  get isBadGateway() {
    return this.status === 502
  }
}

// 422 issues keyed by field: loc ['body', 'adjective'] -> { adjective: 'Field required' }
export function fieldErrorsFrom(error: ApiError): Record<string, string> {
  const fieldErrors: Record<string, string> = {}
  for (const issue of error.issues) {
    const field = issue.loc.at(-1)
    if (typeof field === 'string') fieldErrors[field] ??= currentLanguage() === 'en' ? issue.msg : t('Check this field.')
  }
  return fieldErrors
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}
