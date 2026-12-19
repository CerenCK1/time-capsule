import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
} from 'firebase/auth'
import { auth, googleProvider } from './firebase.js'

const ERRORS = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/email-already-in-use': 'Bu e-posta ile zaten bir hesap var.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/invalid-email': 'Geçerli bir e-posta girin.',
  'auth/popup-closed-by-user': 'Google penceresi kapatıldı.',
  'auth/operation-not-allowed': 'Bu giriş yöntemi Firebase konsolunda açık değil.',
  'auth/unauthorized-domain': "Bu alan adı Firebase'de yetkili değil.",
}

export default function Login() {
  const [mode, setMode] = useState('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function run(action) {
    setError('')
    setBusy(true)
    try {
      await action()
    } catch (err) {
      setError(ERRORS[err.code] ?? 'Giriş yapılamadı. Tekrar deneyin.')
    } finally {
      setBusy(false)
    }
  }

  function submit(e) {
    e.preventDefault()
    const fn = mode === 'signin' ? signInWithEmailAndPassword : createUserWithEmailAndPassword
    run(() => fn(auth, email, password))
  }

  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 px-4">
      <div className="w-full max-w-sm rounded-2xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
        <h1 className="text-2xl font-bold text-slate-900">TimeCapsule AI</h1>
        <p className="mt-1 text-sm text-teal-700">Düşüncelerinin nasıl geliştiğini keşfet.</p>

        <form onSubmit={submit} className="mt-6 space-y-3">
          <input
            type="email" required autoComplete="email" placeholder="E-posta"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-teal-600"
          />
          <input
            type="password" required minLength={6} placeholder="Şifre"
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password} onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 focus:outline-teal-600"
          />
          <button
            disabled={busy}
            className="w-full rounded-lg bg-teal-700 py-2 font-medium text-white hover:bg-teal-800 disabled:opacity-50"
          >
            {mode === 'signin' ? 'Giriş yap' : 'Hesap oluştur'}
          </button>
        </form>

        <button
          onClick={() => run(() => signInWithPopup(auth, googleProvider))}
          disabled={busy}
          className="mt-3 w-full rounded-lg border border-slate-300 py-2 font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          Google ile devam et
        </button>

        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}

        <p className="mt-6 text-center text-sm text-slate-600">
          {mode === 'signin' ? 'Hesabın yok mu?' : 'Zaten hesabın var mı?'}{' '}
          <button
            type="button"
            onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}
            className="font-medium text-teal-700 hover:underline"
          >
            {mode === 'signin' ? 'Kayıt ol' : 'Giriş yap'}
          </button>
        </p>
      </div>
    </main>
  )
}
