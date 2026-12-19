import { Link, Outlet } from 'react-router'
import { useAuth } from '../auth.jsx'
import { ROLE_LABELS } from '../labels.js'

// Shell for every signed-in page: top bar with the user and sign-out, page content below.
export default function Layout() {
  const { me, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <Link to="/" className="text-lg font-bold">
            TimeCapsule AI
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-slate-600 sm:inline">
              {me.name || me.email} · {ROLE_LABELS[me.role] ?? me.role}
            </span>
            <button
              onClick={logout}
              className="rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100"
            >
              Çıkış yap
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  )
}
