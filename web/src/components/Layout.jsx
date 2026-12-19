import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ChevronDown, LayoutGrid, LogOut, Plus } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router'
import { useAuth } from '../auth.jsx'
import { ROLE_LABELS } from '../labels.js'
import Logo from './Logo.jsx'
import { cx } from './ui/index.js'

const LINKS = {
  student: [{ to: '/', text: 'Kapsüllerim', icon: LayoutGrid }],
  teacher: [
    { to: '/', text: 'Kapsüller', icon: LayoutGrid },
    { to: '/kapsul/yeni', text: 'Yeni kapsül', icon: Plus },
  ],
}

// Shell for every signed-in page: top bar with navigation and the user menu, page content below.
export default function Layout() {
  const { me, logout } = useAuth()
  const { pathname } = useLocation()
  // Capsule and report pages belong to the list, so it stays marked there.
  const links = (LINKS[me.role] ?? LINKS.student).map((link) => ({
    ...link,
    current: link.to === '/kapsul/yeni' ? pathname === link.to : pathname !== '/kapsul/yeni',
  }))

  return (
    <div className="min-h-screen bg-mesh">
      <header className="sticky top-0 z-20 border-b border-line/80 bg-paper/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-2.5 sm:gap-6 sm:px-6">
          <Link to="/" className="inline-flex min-h-11 items-center rounded-control" aria-label="Ana sayfa">
            <Logo />
          </Link>
          <nav aria-label="Ana menü" className="hidden items-center gap-1 sm:flex">
            {links.map(({ to, text, icon: Icon, current }) => (
              <Link
                key={to}
                to={to}
                aria-current={current ? 'page' : undefined}
                className={cx(
                  'inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold transition-colors',
                  current ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-first-100 hover:text-ink',
                )}
              >
                <Icon className="size-4" aria-hidden="true" />
                {text}
              </Link>
            ))}
          </nav>
          {/* key closes the menu on every page change */}
          <UserMenu key={pathname} me={me} links={links} onLogout={logout} />
        </div>
      </header>
      {/* key restarts the entrance animation on every page change */}
      <main key={pathname} className="mx-auto max-w-5xl animate-fade-up px-4 py-6 sm:px-6 sm:py-10">
        <Outlet />
      </main>
    </div>
  )
}

// Avatar button with the name, role and sign-out. On phones it also holds the navigation links.
function UserMenu({ me, links, onLogout }) {
  const [open, setOpen] = useState(false)
  const root = useRef(null)
  const button = useRef(null)
  const name = me.name || me.email

  useEffect(() => {
    if (!open) return
    const onPointer = (event) => !root.current?.contains(event.target) && setOpen(false)
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      button.current?.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const item =
    'flex min-h-11 w-full items-center gap-3 rounded-control px-3 text-left text-[15px] font-semibold transition-colors'

  return (
    <div ref={root} className="relative ml-auto">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="user-menu"
        aria-label={`Hesap menüsü: ${name}`}
        onClick={() => setOpen((v) => !v)}
        className="flex min-h-11 items-center gap-2 rounded-full bg-surface py-1 pr-2.5 pl-1 shadow-card ring-1 ring-line transition-shadow hover:shadow-lift"
      >
        <span
          className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-gradient text-sm font-bold text-white"
          aria-hidden="true"
        >
          {initials(name)}
        </span>
        <span className="hidden max-w-40 truncate text-sm font-semibold md:block">{name}</span>
        <ChevronDown className={cx('size-4 text-ink-faint transition-transform', open && 'rotate-180')} aria-hidden="true" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="user-menu"
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.16 }}
            className="absolute top-full right-0 mt-2 w-64 origin-top-right rounded-card bg-surface p-2 shadow-dialog ring-1 ring-line"
          >
            <div className="px-3 pt-2 pb-3">
              <p className="font-bold break-words">{name}</p>
              <p className="text-sm text-ink-faint">{ROLE_LABELS[me.role] ?? me.role}</p>
            </div>
            <nav aria-label="Mobil menü" className="border-t border-line py-2 sm:hidden">
              {links.map(({ to, text, icon: Icon, current }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setOpen(false)}
                  aria-current={current ? 'page' : undefined}
                  className={cx(item, current ? 'bg-brand-50 text-brand-700' : 'text-ink-soft hover:bg-first-100')}
                >
                  <Icon className="size-4" aria-hidden="true" />
                  {text}
                </Link>
              ))}
            </nav>
            <div className="border-t border-line pt-2">
              <button type="button" onClick={onLogout} className={cx(item, 'text-danger-600 hover:bg-danger-50')}>
                <LogOut className="size-4" aria-hidden="true" />
                Çıkış yap
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function initials(name = '') {
  const parts = name.split(/[\s@.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toLocaleUpperCase('tr-TR') || '?'
}
