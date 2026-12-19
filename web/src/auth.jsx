import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import { apiFetch } from './api.js'

const AuthContext = createContext(null)

// Holds the Firebase user and the matching /api/me record.
//   user: undefined while Firebase restores the session, null when signed out
//   me:   { id, name, email, role, demo } once /api/me has answered
export function AuthProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [me, setMe] = useState(null)
  const [meError, setMeError] = useState(null)

  const loadMe = useCallback(async () => {
    try {
      const data = await apiFetch('/api/me')
      setMe(data)
      setMeError(null)
      return data
    } catch (err) {
      setMeError(err)
      return null
    }
  }, [])

  useEffect(
    () =>
      onAuthStateChanged(auth, (next) => {
        setUser(next)
        setMe(null)
        setMeError(null)
        if (next) loadMe()
      }),
    [loadMe],
  )

  const refreshMe = useCallback(() => {
    setMeError(null)
    return loadMe()
  }, [loadMe])

  const logout = useCallback(() => signOut(auth), [])

  const value = useMemo(() => {
    const loading = user === undefined || (Boolean(user) && !me && !meError)
    return { user, me, meError, loading, refreshMe, logout }
  }, [user, me, meError, refreshMe, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

// oxlint-disable-next-line react/only-export-components -- the hook belongs with its provider
export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
