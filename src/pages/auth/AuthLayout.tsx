import type { ReactNode } from 'react'
import { Eye, Layers, Sparkles, Undo2 } from 'lucide-react'
import { Logo } from '../../components/Brand'
import { CodeLines } from '../../components/CodeLines'

const sample = `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

fact(4)`

const POINTS = [
  { icon: Eye, text: 'See every variable at the moment it changes' },
  { icon: Layers, text: 'Watch the call stack grow and unwind' },
  { icon: Undo2, text: 'Step backwards as well as forwards' },
  { icon: Sparkles, text: 'Ask Prep Buddy why, in plain words' },
]

/**
 * Two-column frame for sign in and sign up. It is exactly one screen tall: nothing here should need
 * page scrolling, and on a very short window only the form card scrolls.
 */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid h-dvh grid-rows-[minmax(0,1fr)] overflow-hidden lg:grid-cols-2">
      <div className="flex min-h-0 flex-col px-5 py-5 sm:px-10">
        <Logo />
        <main className="mx-auto flex min-h-0 w-full max-w-[440px] flex-1 flex-col justify-center py-4">
          <div className="max-h-full overflow-y-auto rounded-2xl border border-line bg-surface p-6 sm:p-7">
            <h1 className="text-[26px] font-bold tracking-tight">{title}</h1>
            <p className="mt-1 text-ink-2">{subtitle}</p>
            <div className="mt-5">{children}</div>
          </div>
        </main>
      </div>

      <aside className="relative m-4 hidden min-h-0 items-center justify-center overflow-hidden rounded-3xl border border-line bg-surface p-8 lg:flex" aria-hidden="true">
        <div className="w-full max-w-md">
          <p className="text-[26px] font-semibold leading-snug tracking-tight">Three calls deep and still waiting. Now you can see why.</p>
          <div className="mt-6 overflow-hidden rounded-xl border border-white/10 shadow-lg">
            <CodeLines code={sample} activeLine={4} />
            <div className="border-t border-white/10 bg-code-bg px-4 py-3 font-mono text-[13px] text-code-ink">
              <p className="mb-2 font-sans text-code-dim">Call stack</p>
              {['fact(n=4)', 'fact(n=3)', 'fact(n=2)'].map((f, i) => (
                <div key={f} className={`mb-1 rounded-md px-3 py-1.5 ${i === 2 ? 'bg-mark text-mark-ink' : 'bg-white/5'}`} style={{ marginLeft: i * 14 }}>
                  {f}
                </div>
              ))}
            </div>
          </div>
          <ul className="mt-6 grid gap-2.5 [@media(max-height:720px)]:hidden">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-[15px] text-ink-2">
                <Icon className="size-4 shrink-0 text-trace" />
                {text}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  )
}
