import { Link } from 'react-router-dom'

/** The mark is a tiny code listing with the running line highlighted. */
export function LogoMark({ className = 'size-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-ink" />
      <rect x="6" y="8" width="14" height="3" rx="1.5" className="fill-ink-3" />
      <rect x="4" y="14.5" width="24" height="5" rx="1.5" className="fill-mark" />
      <rect x="8" y="15.5" width="12" height="3" rx="1.5" fill="#152238" />
      <rect x="6" y="23" width="10" height="3" rx="1.5" className="fill-ink-3" />
    </svg>
  )
}

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-bold tracking-tight text-ink" aria-label="YourPrepBuddy home">
      <LogoMark />
      <span className="text-[17px]">YourPrepBuddy</span>
    </Link>
  )
}
