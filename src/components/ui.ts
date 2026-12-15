/** Shared class strings. Kept as plain strings so they work on <a>, <Link> and <button>. */
const base =
  'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-50'

export const btn = {
  primary: `${base} bg-trace px-4 py-2.5 text-[15px] text-trace-ink hover:bg-trace/90`,
  ink: `${base} bg-ink px-4 py-2.5 text-[15px] text-on-ink hover:bg-ink/85`,
  ghost: `${base} px-3 py-2 text-[15px] text-ink-2 hover:bg-paper-2 hover:text-ink`,
  outline: `${base} border border-line bg-surface px-4 py-2.5 text-[15px] text-ink hover:border-ink-3`,
  lg: 'px-5 py-3 text-base',
}

export const field =
  'w-full rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink-3 transition-colors hover:border-ink-3 focus:border-trace focus:outline-none focus:ring-2 focus:ring-trace/25 aria-[invalid=true]:border-drop aria-[invalid=true]:focus:ring-drop/25'
