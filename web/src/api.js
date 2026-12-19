import { auth } from './firebase.js'

// Error thrown for any failed API call. `status` is the HTTP status (0 when the
// network itself failed) and `code` is the API's error code, e.g. "not_open".
export class ApiError extends Error {
  constructor(message, { status = 0, code = null } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

// fetch wrapper that attaches the signed-in user's Firebase ID token.
export async function apiFetch(path, options = {}) {
  const token = await auth.currentUser?.getIdToken()
  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  let res
  try {
    res = await fetch(path, { ...options, headers })
  } catch {
    throw new ApiError('Sunucuya ulaşılamadı. Bağlantını kontrol edip tekrar dene.', { code: 'network' })
  }

  const data = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(data?.error ?? 'Bir şeyler ters gitti. Tekrar dene.', {
      status: res.status,
      code: data?.code ?? null,
    })
  }
  return data
}
