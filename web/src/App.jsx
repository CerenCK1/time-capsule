import { useEffect, useState } from 'react'
import { signOut } from 'firebase/auth'
import { auth } from './firebase.js'
import { apiFetch } from './api.js'
import { useAuth } from './useAuth.js'
import Login from './Login.jsx'

export default function App() {
  const user = useAuth()
  const [me, setMe] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) return
    setError('')
    apiFetch('/api/me').then(setMe).catch((err) => setError(err.message))
  }, [user])

  if (user === undefined) {
    return <p className="p-8 text-slate-500">Yükleniyor…</p>
  }
  if (!user) return <Login />

  return (
    <main className="mx-auto max-w-2xl px-4 py-10">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-slate-900">TimeCapsule AI</h1>
        <button
          onClick={() => signOut(auth)}
          className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm hover:bg-slate-50"
        >
          Çıkış yap
        </button>
      </header>
      <p className="mt-6 text-slate-700">
        Hoş geldin, <strong>{user.displayName ?? user.email}</strong>.
      </p>
      <section className="mt-6 rounded-xl bg-slate-50 p-4 text-sm ring-1 ring-slate-200">
        <h2 className="font-semibold text-slate-800">Backend doğrulaması (/api/me)</h2>
        {error && <p className="mt-2 text-red-600">{error}</p>}
        {me && <pre className="mt-2 overflow-x-auto text-slate-700">{JSON.stringify(me, null, 2)}</pre>}
        {!me && !error && <p className="mt-2 text-slate-500">Kontrol ediliyor…</p>}
      </section>
    </main>
  )
}
