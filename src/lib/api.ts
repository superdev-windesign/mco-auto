// Calls to our own API (server/index.mjs), which runs on the same domain under /api.

export class ApiError extends Error {
  status: number
  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

export async function api<T>(method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch(`/api${path}`, {
      method,
      credentials: 'same-origin',
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(15_000),
    })
  } catch {
    throw new ApiError('No connection. Please check your internet and try again.', 0)
  }
  const isJson = (res.headers.get('content-type') ?? '').includes('application/json')
  const data = isJson ? await res.json() : null
  // A static preview without the API answers with a web page instead of JSON.
  if (!data) throw new ApiError('This is not available right now. Please try again later.', res.status)
  if (!res.ok) throw new ApiError(data.error ?? 'Something went wrong. Please try again.', res.status)
  return data as T
}
