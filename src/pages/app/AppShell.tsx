import { Suspense, useEffect, useRef, useState } from 'react'
import type { ReactElement, ReactNode } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom'
import type { LucideIcon } from 'lucide-react'
import { PanelLeftClose, PanelLeftOpen, BookOpen, Bookmark, Briefcase, BriefcaseBusiness, Bug, Code2, Database, LayoutDashboard, LibraryBig, LogOut, Menu, RotateCcw, UserRound, X } from 'lucide-react'
import { Logo, LogoMark } from '../../components/Brand'
import { isGuest, useAuth } from '../../lib/auth'
import { usePlan } from '../../lib/plans'
import { PageErrorBoundary, PageLoading } from '../../components/PageLoading'

const NAV_GROUPS: { label: string | null; items: { to: string; label: string; icon: LucideIcon; end?: boolean }[] }[] = [
  { label: null, items: [{ to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true }] },
  {
    label: 'DBMS',
    items: [
      { to: '/app/dbms/learn', label: 'Learn', icon: BookOpen },
      { to: '/app/dbms/playground', label: 'Playground', icon: Database },
      { to: '/app/dbms/interview', label: 'SQL interview', icon: Briefcase },
    ],
  },
  {
    label: 'DSA',
    items: [
      { to: '/app/dsa/learn', label: 'Learn', icon: BookOpen },
      { to: '/app/dsa/playground', label: 'Playground', icon: Code2 },
      { to: '/app/dsa/bugs', label: 'Find the bug', icon: Bug },
    ],
  },
  {
    label: 'Practice',
    items: [
      { to: '/app/interview', label: 'Interview prep', icon: BriefcaseBusiness },
      { to: '/app/gallery', label: 'Example gallery', icon: LibraryBig },
      { to: '/app/revision', label: 'Revision', icon: RotateCcw },
      { to: '/app/saved', label: 'Saved', icon: Bookmark },
    ],
  },
  { label: null, items: [{ to: '/app/profile', label: 'Profile', icon: UserRound }] },
]

/** Sends signed-out visitors to /signin and brings them back afterwards. */
// Set by the sign-out button, so the guard sends people to the landing page instead of the sign-in form.
const signOutState = { toLanding: false }

export function RequireAuth({ children }: { children: ReactElement }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) {
    if (signOutState.toLanding) {
      setTimeout(() => (signOutState.toLanding = false))
      return <Navigate to="/" replace />
    }
    return <Navigate to="/signin" replace state={{ from: location.pathname + location.search }} />
  }
  return children
}

export default function AppShell() {
  const { user, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  // Desktop sidebar: full width, or a narrow icon rail. Remembered, and toggled with Ctrl+B (Cmd+B on a Mac).
  const [rail, setRail] = useState(() => {
    try {
      return localStorage.getItem('ypb-sidebar') === 'rail'
    } catch {
      return false
    }
  })
  const toggleRail = () =>
    setRail((r) => {
      try {
        localStorage.setItem('ypb-sidebar', r ? 'full' : 'rail')
      } catch {
        /* the preference is a nice-to-have */
      }
      return !r
    })
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'b') {
        e.preventDefault()
        toggleRail()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])
  const { pathname } = useLocation()
  const menuButton = useRef<HTMLButtonElement>(null)
  const closeButton = useRef<HTMLButtonElement>(null)

  // Mobile menu: focus moves into it, Escape closes it, the page behind does not scroll,
  // and focus returns to the menu button afterwards.
  useEffect(() => {
    if (!open) return
    closeButton.current?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const trigger = menuButton.current
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      trigger?.focus()
    }
  }, [open])

  const renderNav = (compact: boolean) => (
    <nav aria-label="App" className={`flex flex-col ${compact ? 'items-center gap-1' : 'gap-2'}`}>
      {NAV_GROUPS.map((g, gi) => (
        <div key={gi} className={`flex flex-col gap-0.5 ${compact ? 'items-center' : ''} ${gi > 0 && compact ? 'mt-1 border-t border-line pt-1.5' : ''}`}>
          {g.label && !compact && <p className="px-3 pb-0.5 pt-1 text-xs font-semibold text-ink-3">{g.label}</p>}
          {g.items.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              title={compact ? `${g.label ? g.label + ': ' : ''}${label}` : undefined}
              aria-label={compact ? `${g.label ? g.label + ' ' : ''}${label}` : undefined}
              className={({ isActive }) =>
                `flex items-center rounded-lg text-[15px] font-medium transition-colors ${compact ? 'size-10 justify-center' : 'gap-3 px-3 py-1.5'} ${
                  isActive ? 'bg-trace/15 font-semibold text-ink' : 'text-ink-2 hover:bg-paper-2 hover:text-ink'
                }`
              }
            >
              <Icon className="size-[18px] shrink-0" aria-hidden="true" />
              {!compact && label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
  const nav = renderNav(false)

  const plan = usePlan()
  const signOutButton = (
    <button
      type="button"
      onClick={() => {
        signOutState.toLanding = true
        signOut()
      }}
      className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
      aria-label={isGuest(user) ? 'Leave guest session' : 'Sign out'}
      title={isGuest(user) ? 'Leave guest session' : 'Sign out'}
    >
      <LogOut className="size-[18px]" aria-hidden="true" />
    </button>
  )
  const avatar = (
    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-mark font-bold text-mark-ink" title={`${user?.name} (${plan.name} plan)`} aria-hidden="true">
      {user?.name.charAt(0).toUpperCase()}
    </span>
  )
  const footer = (
    <div className="shrink-0 border-t border-line pt-3">
      <div className="flex items-center gap-3 px-1">
        {avatar}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{user?.name}</p>
          <p className="truncate text-xs text-ink-3">
            <span className="font-medium text-ink-2">{plan.name} plan</span>
            {!isGuest(user) && user?.email ? ` · ${user.email}` : ''}
          </p>
        </div>
        {signOutButton}
      </div>
      {plan.plan !== 'pro' && (
        <Link to={isGuest(user) ? '/signup' : '/#plans'} className="mt-2.5 block rounded-lg bg-paper-2 px-3 py-2 text-[13px] text-ink-2 hover:text-ink">
          {isGuest(user) ? 'Create a free account to save your progress.' : 'See what Pro adds.'}
        </Link>
      )}
    </div>
  )
  const railFooter = (
    <div className="flex shrink-0 flex-col items-center gap-1.5 border-t border-line pt-2.5">
      {avatar}
      {signOutButton}
    </div>
  )

  return (
    <div className="min-h-dvh text-ink lg:grid lg:grid-cols-[var(--sb)_minmax(0,1fr)] lg:transition-[grid-template-columns] lg:duration-200" style={{ ['--sb' as string]: rail ? '4.25rem' : '15rem' }}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      {/* Desktop sidebar */}
      <aside className={`sticky top-0 hidden h-dvh flex-col gap-3 overflow-hidden border-r border-line bg-surface py-4 lg:flex ${rail ? 'items-center px-2' : 'px-3'}`}>
        <div className={`flex shrink-0 items-center ${rail ? 'flex-col gap-2' : 'justify-between px-1'}`}>
          {rail ? (
            <Link to="/app" aria-label="PrepLens home" title="PrepLens"><LogoMark className="size-9" /></Link>
          ) : (
            <Logo to="/app" />
          )}
          <button
            type="button"
            onClick={toggleRail}
            className="grid size-9 shrink-0 place-items-center rounded-lg text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink"
            aria-label={rail ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-expanded={!rail}
            title={`${rail ? 'Expand' : 'Collapse'} sidebar (Ctrl+B)`}
          >
            {rail ? <PanelLeftOpen className="size-[18px]" aria-hidden="true" /> : <PanelLeftClose className="size-[18px]" aria-hidden="true" />}
          </button>
        </div>
        <div className="no-scrollbar min-h-0 flex-1 overflow-y-auto">{renderNav(rail)}</div>
        {rail ? railFooter : footer}
      </aside>

      {/* Mobile top bar and drawer */}
      <header className="glass-nav sticky top-0 z-30 flex h-14 items-center justify-between rounded-none border-x-0 border-t-0 px-4 lg:hidden">
        <Logo to="/app" />
        <button
          ref={menuButton}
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
          <button type="button" tabIndex={-1} className="absolute inset-0 bg-ink/40" onClick={() => setOpen(false)} aria-label="Close menu" />
          <div className="absolute inset-y-0 left-0 flex w-72 flex-col gap-4 bg-surface px-4 py-5 shadow-xl">
            <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto">
              <div className="flex items-center justify-between px-1">
                <Logo to="/app" />
                <button
                  ref={closeButton}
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

      <main id="main" tabIndex={-1} className="mx-auto w-full min-w-0 max-w-7xl focus:outline-none">
        <PageErrorBoundary resetKey={pathname}>
          <Suspense fallback={<PageLoading />}>
            <Outlet />
          </Suspense>
        </PageErrorBoundary>
      </main>
    </div>
  )
}

/** Consistent page heading for app screens. */
export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 px-5 pb-1 pt-8 sm:px-8">
      <div>
        <h1 className="text-[28px] font-bold tracking-tight dark:[text-shadow:0_1px_14px_rgba(6,10,24,0.5)] sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-[65ch] text-[17px] text-ink-2 dark:[text-shadow:0_1px_14px_rgba(6,10,24,0.6)]">{description}</p>}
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
