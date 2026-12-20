const BASE_URL = (import.meta.env.VITE_API_URL || 'http://localhost:8080').replace(/\/+$/, '')
const FALLBACK_MESSAGE = 'Something went wrong. Please try again later'

interface ErrorBody {
  code?: string
  error?: string
  fields?: Record<string, string>
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: Record<string, string>

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export async function request<T>(path: string, init: RequestInit = {}): Promise<{ body: T; headers: Headers }> {
  const headers = new Headers({ 'Accept-Language': 'en' })
  if (init.body) headers.set('Content-Type', 'application/json')

  let response: Response
  try {
    response = await fetch(BASE_URL + path, { ...init, headers })
  } catch (error) {
    if (init.signal?.aborted) throw error
    throw new ApiError(0, 'network_error', "Can't reach the server. Check your connection and try again")
  }

  const body: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const { code, error, fields } = (body ?? {}) as ErrorBody
    throw new ApiError(response.status, code ?? 'unknown_error', error ?? FALLBACK_MESSAGE, fields)
  }
  if (body === null) throw new ApiError(response.status, 'invalid_response', FALLBACK_MESSAGE)
  return { body: body as T, headers: response.headers }
}

export function errorMessage(error: unknown): string {
  return error instanceof ApiError ? error.message : FALLBACK_MESSAGE
}
