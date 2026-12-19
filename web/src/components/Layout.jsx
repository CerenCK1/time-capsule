import { LogOut } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth.jsx'
import { ROLE_LABELS } from '../labels.js'
import Logo from './Logo.jsx'
import { Button } from './ui/index.js'

// Shell for every signed-in page: top bar with the user and sign-out, page content below.
export default function Layout() {
  const { me, logout } = useAuth()
  const { pathname } = useLocation()
  const name = me.name || me.email

  return (
    <div className="min-h-screen bg-mesh">
      <header className="sticky top-0 z-20 border-b border-line/80 bg-paper/70 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Link to="/" className="inline-flex min-h-11 items-center rounded-control" aria-label="Ana sayfa">
            <Logo />
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden text-right leading-tight sm:block">
              <p className="max-w-48 truncate text-sm font-semibold">{name}</p>
              <p className="text-xs text-ink-faint">{ROLE_LABELS[me.role] ?? me.role}</p>
            </div>
            <span
              className="grid size-10 shrink-0 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-white shadow-glow"
              aria-hidden="true"
            >
              {initials(name)}
            </span>
            <Button variant="ghost" icon={LogOut} onClick={logout} className="px-3" aria-label="Çıkış yap">
              <span className="hidden sm:inline">Çıkış</span>
            </Button>
          </div>
        </div>
      </header>
      {/* key restarts the entrance animation on every page change */}
      <main key={pathname} className="mx-auto max-w-5xl animate-fade-up px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  )
}

function initials(name = '') {
  const parts = name.split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toLocaleUpperCase('tr-TR') || '?'
}
