import { useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { BookOpen, Code2, Database, LayoutDashboard, LogOut, Menu, UserRound, X } from 'lucide-react'
import { Logo, ThemeToggle } from '../../components/Brand'
import { isGuest, useAuth } from '../../lib/auth'

const NAV = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/python', label: 'Python visualizer', icon: Code2 },
  { to: '/app/sql', label: 'SQL visualizer', icon: Database },
  { to: '/app/lessons', label: 'Lessons', icon: BookOpen },
  { to: '/app/profile', label: 'Profile', icon: UserRound },
]

/** Sends signed-out visitors to /signin and brings them back afterwards. */
export function RequireAuth({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname + location.search }} />
  return children
}

export default function AppShell() {
  const { user, signOut } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  const nav = (
    <nav aria-label="App" className="flex flex-col gap-0.5">
      {NAV.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2 text-[15px] font-medium transition-colors ${
              isActive ? 'bg-ink text-paper' : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
            }`
          }
        >
          <Icon className="size-[18px]" aria-hidden="true" />
          {label}
        </NavLink>
      ))}
    </nav>
  )

  const footer = (
    <div className="border-t border-line pt-4">
      <div className="flex items-center gap-3 px-1">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mark font-bold text-mark-ink" aria-hidden="true">
          {user?.name.charAt(0).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-ink-3">{isGuest(user) ? 'Guest session' : user?.email}</p>
        </div>
        <ThemeToggle />
      </div>
      {isGuest(user) && (
        <Link to="/signup" className="mt-3 block rounded-lg bg-paper-2 px-3 py-2 text-sm text-ink-2 hover:text-ink">
          Create an account to save your progress.
        </Link>
      )}
      <button
        type="button"
        onClick={() => {
          signOut()
          navigate('/')
        }}
        className="mt-3 flex w-full items-center gap-3 rounded-lg px-3 py-2 text-[15px] text-ink-2 hover:bg-paper-2 hover:text-ink"
      >
        <LogOut className="size-[18px]" aria-hidden="true" />
        {isGuest(user) ? 'Leave guest session' : 'Sign out'}
      </button>
    </div>
  )

  return (
    <div className="min-h-dvh bg-paper text-ink lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-dvh flex-col justify-between border-r border-line bg-surface px-4 py-5 lg:flex">
        <div className="flex flex-col gap-8">
          <div className="px-1">
            <Logo to="/app" />
          </div>
          {nav}
        </div>
        {footer}
      </aside>

      {/* Mobile top bar and drawer */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-line bg-surface px-4 lg:hidden">
        <Logo to="/app" />
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-paper-2"
          aria-label="Open menu"
          aria-expanded={open}
        >
          <Menu className="size-5" />
        </button>
      </header>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col justify-between bg-surface px-4 py-5 shadow-xl">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between px-1">
                <Logo to="/app" />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid size-9 place-items-center rounded-lg text-ink-2 hover:bg-paper-2"
                  aria-label="Close menu"
                >
                  <X className="size-5" />
                </button>
              </div>
              {nav}
            </div>
            {footer}
          </div>
        </div>
      )}

      <main id="main" className="min-w-0">
        <Outlet />
      </main>
    </div>
  )
}

/** Consistent page heading for app screens. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-5 pb-5 pt-7 sm:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1.5 max-w-[65ch] text-ink-2">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

/** Marks a screen whose engine is not wired up yet. Remove as each part lands. */
export function PreviewNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-center gap-2 rounded-lg border border-dashed border-ink-3/50 px-3 py-2 text-sm text-ink-2">
      <span className="size-2 shrink-0 rounded-full bg-mark ring-2 ring-mark/30" aria-hidden="true" />
      {children}
    </p>
  )
}
