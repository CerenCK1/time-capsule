import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from 'firebase/auth'
import { GraduationCap, Presentation } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { auth, googleProvider } from '../../firebase.js'
import { apiFetch } from '../../api.js'
import { useAuth } from '../../auth.jsx'
import { Alert, Button, Field, Input, cx } from '../ui/index.js'
import { demoTeacher, hasDemoStudents, pickDemoStudent } from './demoAccounts.js'

const ERRORS = {
  'auth/invalid-credential': 'E-posta veya şifre hatalı.',
  'auth/wrong-password': 'E-posta veya şifre hatalı.',
  'auth/user-not-found': 'Bu e-posta ile bir hesap bulunamadı.',
  'auth/email-already-in-use': 'Bu e-posta ile zaten bir hesap var. Giriş yapmayı dene.',
  'auth/weak-password': 'Şifre en az 6 karakter olmalı.',
  'auth/invalid-email': 'Geçerli bir e-posta gir.',
  'auth/missing-password': 'Şifreni gir.',
  'auth/too-many-requests': 'Çok fazla deneme yapıldı. Biraz bekleyip tekrar dene.',
  'auth/network-request-failed': 'İnternet bağlantısı yok gibi görünüyor.',
  'auth/popup-closed-by-user': 'Google penceresi kapatıldı.',
  'auth/popup-blocked': 'Tarayıcın Google penceresini engelledi. Açılır pencerelere izin ver.',
  'auth/operation-not-allowed': 'Bu giriş yöntemi şu an kapalı.',
  'auth/unauthorized-domain': 'Bu adresten giriş yapılamıyor.',
}

const TABS = [
  ['signin', 'Giriş yap'],
  ['signup', 'Kayıt ol'],
]

export default function AuthCard({ className }) {
  const { refreshMe } = useAuth()
  const [mode, setMode] = useState('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(null) // which action is running: 'form' | 'google' | 'student' | 'teacher'

  async function run(key, action) {
    setError('')
    setBusy(key)
    try {
      await action()
    } catch (err) {
      setError(ERRORS[err.code] ?? 'Giriş yapılamadı. Tekrar dene.')
      setBusy(null)
    }
  }

  function submit(e) {
    e.preventDefault()
    if (mode === 'signin') {
      run('form', () => signInWithEmailAndPassword(auth, email, password))
      return
    }
    run('form', async () => {
      const { user } = await createUserWithEmailAndPassword(auth, email, password)
      const trimmed = name.trim()
      await updateProfile(user, { displayName: trimmed })
      // The account exists either way; a failed name save must not block sign-up.
      try {
        await apiFetch('/api/me', { method: 'PATCH', body: JSON.stringify({ name: trimmed }) })
        await refreshMe()
      } catch {
        // ignore
      }
    })
  }

  function demo(key, account) {
    if (!account) return
    run(key, () => signInWithEmailAndPassword(auth, account.email, account.password))
  }

  const disabled = busy !== null

  return (
    <div className={cx('rounded-[1.75rem] bg-surface p-6 shadow-[0_32px_80px_-20px_rgb(0_0_0/0.6)] ring-1 ring-white/70 sm:p-8', className)}>
      {(demoTeacher || hasDemoStudents) && (
        <div className="mb-6">
          <p className="text-sm font-semibold text-ink-soft">Hemen dene, hesap gerekmez</p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            {hasDemoStudents && (
              <Button
                size="lg"
                icon={GraduationCap}
                loading={busy === 'student'}
                disabled={disabled}
                onClick={() => demo('student', pickDemoStudent())}
              >
                Öğrenci olarak
              </Button>
            )}
            {demoTeacher && (
              <Button
                size="lg"
                variant="secondary"
                icon={Presentation}
                loading={busy === 'teacher'}
                disabled={disabled}
                onClick={() => demo('teacher', demoTeacher)}
              >
                Öğretmen olarak
              </Button>
            )}
          </div>
          <div className="mt-6 flex items-center gap-3 text-sm text-ink-faint">
            <span className="h-px flex-1 bg-line" />
            veya hesabınla devam et
            <span className="h-px flex-1 bg-line" />
          </div>
        </div>
      )}

      <div role="tablist" aria-label="Giriş veya kayıt" className="relative grid grid-cols-2 rounded-control bg-first-100 p-1">
        {TABS.map(([key, text]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={mode === key}
            onClick={() => {
              setMode(key)
              setError('')
            }}
            className={cx(
              'relative z-10 min-h-11 rounded-[0.6rem] text-[15px] font-semibold transition-colors',
              mode === key ? 'text-ink' : 'text-ink-faint hover:text-ink-soft',
            )}
          >
            {mode === key && (
              <motion.span
                layoutId="auth-tab"
                className="absolute inset-0 -z-10 rounded-[0.6rem] bg-surface shadow-card"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            {text}
          </button>
        ))}
      </div>

      <form onSubmit={submit} className="mt-5 space-y-4">
        <AnimatePresence initial={false}>
          {mode === 'signup' && (
            <motion.div
              key="name"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <Field label="Adın ve soyadın">
                <Input
                  id="auth-name"
                  required
                  autoComplete="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Deniz Ak"
                />
              </Field>
            </motion.div>
          )}
        </AnimatePresence>
        <Field label="E-posta">
          <Input
            id="auth-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ornek@okul.edu.tr"
          />
        </Field>
        <Field label="Şifre" hint={mode === 'signup' ? 'En az 6 karakter' : undefined}>
          <Input
            id="auth-password"
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>

        <AnimatePresence>
          {error && (
            <motion.div initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <Alert tone="danger">{error}</Alert>
            </motion.div>
          )}
        </AnimatePresence>

        <Button type="submit" size="lg" className="w-full" loading={busy === 'form'} disabled={disabled}>
          {mode === 'signin' ? 'Giriş yap' : 'Hesabımı oluştur'}
        </Button>
      </form>

      <Button
        variant="secondary"
        size="lg"
        className="mt-3 w-full"
        loading={busy === 'google'}
        disabled={disabled}
        onClick={() => run('google', () => signInWithPopup(auth, googleProvider))}
      >
        <GoogleIcon />
        Google ile devam et
      </Button>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
      <path fill="#4285F4" d="M22.6 12.3c0-.8-.1-1.5-.2-2.3H12v4.3h5.9a5 5 0 0 1-2.2 3.3v2.8h3.6c2.1-1.9 3.3-4.8 3.3-8.1Z" />
      <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
      <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10l3.7-2.9Z" />
      <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
    </svg>
  )
}
