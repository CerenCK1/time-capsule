import { auth } from './firebase.js'

// fetch wrapper that attaches the signed-in user's Firebase ID token.
export async function apiFetch(path, options = {}) {
  const token = await auth.currentUser?.getIdToken()
  const headers = new Headers(options.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (options.body && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')

  const res = await fetch(path, { ...options, headers })
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new Error(data?.error ?? `HTTP ${res.status}`)
  return data
}
