import { Link } from 'react-router-dom'

/** The brand icon: a code listing with the running line highlighted and a pointer on it. */
export function LogoMark({ className = 'size-8' }: { className?: string }) {
  return <img src="/icon-192.png" alt="" width={32} height={32} className={`${className} rounded-[22%]`} />
}

export function Logo({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="flex items-center gap-2.5 font-bold tracking-tight text-ink" aria-label="YourPrepBuddy home">
      <LogoMark />
      <span className="text-[17px]">YourPrepBuddy</span>
    </Link>
  )
}
