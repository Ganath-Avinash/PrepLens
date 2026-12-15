/** Prep Buddy's avatar: a speech bubble holding the brand's highlighted code line. */
export function BuddyMark({ className = 'size-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="buddy-bg" x1="4" y1="0" x2="32" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4C5FD5" />
          <stop offset="1" stopColor="#1B2360" />
        </linearGradient>
      </defs>
      <path d="M8 3h20a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H17l-6.5 5.2a.8.8 0 0 1-1.3-.6V27H8a5 5 0 0 1-5-5V8a5 5 0 0 1 5-5Z" fill="url(#buddy-bg)" />
      <rect x="9" y="10" width="11" height="2.6" rx="1.3" fill="#B9C8F2" fillOpacity="0.7" />
      <rect x="7.5" y="14.8" width="21" height="5.2" rx="1.8" fill="#FFD43B" />
      <rect x="10.5" y="16.4" width="9" height="2" rx="1" fill="#1B2360" />
      <rect x="9" y="22.4" width="7" height="2.2" rx="1.1" fill="#B9C8F2" fillOpacity="0.7" />
    </svg>
  )
}
