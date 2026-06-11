import type { ProblemDetails, ValidationProblemDetails } from './types'

const BASE_URL = import.meta.env.VITE_API_BASE_URL

/**
 * Error thrown for 400 responses with ASP.NET Core ValidationProblemDetails
 * (PascalCase field names in `errors`, e.g. "FirstName", "Addresses[0].Street").
 */
export class ValidationApiError extends Error {
  readonly status: number
  readonly errors: Record<string, string[]>

  constructor(problem: ValidationProblemDetails) {
    super(problem.title ?? 'Validation failed')
    this.name = 'ValidationApiError'
    this.status = problem.status ?? 400
    this.errors = problem.errors ?? {}
  }
}

/**
 * Error thrown for other non-2xx responses (404, 409, 500, ...) that follow
 * the ProblemDetails shape, or any other API failure.
 */
export class ApiError extends Error {
  readonly status: number
  readonly problem?: ProblemDetails

  constructor(status: number, problem?: ProblemDetails) {
    super(problem?.title ?? problem?.detail ?? `Request failed with status ${status}`)
    this.name = 'ApiError'
    this.status = status
    this.problem = problem
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  body?: unknown
  signal?: AbortSignal
}

/**
 * Minimal typed fetch wrapper for the Registration API.
 * - Sends/expects JSON (camelCase).
 * - Throws ValidationApiError for 400 responses.
 * - Throws ApiError for other non-2xx responses.
 * - Returns `undefined` for 204 No Content responses.
 */
export async function apiRequest<TResponse>(
  path: string,
  options: RequestOptions = {},
): Promise<TResponse> {
  const { method = 'GET', body, signal } = options

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    signal,
  })

  if (response.status === 204) {
    return undefined as TResponse
  }

  const contentType = response.headers.get('content-type') ?? ''
  const isJson = contentType.includes('application/json')
  const data = isJson ? await response.json().catch(() => undefined) : undefined

  if (!response.ok) {
    if (response.status === 400 && data && typeof data === 'object' && 'errors' in data) {
      throw new ValidationApiError(data as ValidationProblemDetails)
    }
    throw new ApiError(response.status, data as ProblemDetails | undefined)
  }

  return data as TResponse
}
