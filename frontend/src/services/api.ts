const apiBaseUrl: string = import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? 'http://localhost:3000/api' : '/api')

export class HttpError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'HttpError'
    this.status = status
  }
}

async function getErrorMessage(response: Response): Promise<string> {
  const fallback = `HTTP ${response.status} ${response.statusText}`.trim()
  const contentType = response.headers.get('content-type')?.toLowerCase() ?? ''

  if (contentType.includes('json')) {
    const body = await response.json().catch(() => null)
    for (const message of [body?.error, body?.message]) {
      if (typeof message === 'string' && message.trim()) return message.trim()
    }
  }

  if (contentType.startsWith('text/plain')) {
    return (await response.text()).trim() || fallback
  }

  return fallback
}

/** Pass a path relative to the API root, e.g. '/ads'. Read the response as needed. */
export async function apiRequest(path: string, options?: RequestInit): Promise<Response> {
  const url = `${apiBaseUrl.replace(/\/+$/, '')}/${path.replace(/^\/+/, '')}`
  const response = await fetch(url, options)

  if (!response.ok) {
    throw new HttpError(response.status, await getErrorMessage(response))
  }

  return response
}
