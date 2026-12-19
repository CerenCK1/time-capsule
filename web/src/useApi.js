import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from './api.js'

// Loads `path` with apiFetch and keeps it fresh.
//   const { data, error, loading, reload } = useApi('/api/capsules')
//   useApi(`/api/analyses/${id}`, { intervalMs: 1500 })  // polls until intervalMs is falsy
// Pass `null` as path to skip loading. Polling never shows the loading state again,
// so the screen does not flicker; a failed poll keeps the last good data.
export function useApi(path, { intervalMs } = {}) {
  const [state, setState] = useState(() => initial(path))
  const [version, setVersion] = useState(0)

  const reload = useCallback(() => setVersion((v) => v + 1), [])

  // A new path starts from a clean state. Done during render, not in an effect,
  // so the old path's data is never shown for the new one.
  if (state.path !== path) setState(initial(path))

  useEffect(() => {
    if (!path) return
    let cancelled = false
    let timer

    async function load() {
      try {
        const data = await apiFetch(path)
        if (!cancelled) setState({ path, data, error: null, loading: false })
      } catch (error) {
        if (!cancelled) setState((prev) => ({ ...prev, error, loading: false }))
      }
      if (!cancelled && intervalMs) timer = setTimeout(load, intervalMs)
    }

    load()
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [path, intervalMs, version])

  const { data, error, loading } = state
  return { data, error, loading, reload }
}

function initial(path) {
  return { path, data: null, error: null, loading: Boolean(path) }
}
