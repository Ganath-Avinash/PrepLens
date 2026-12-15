import type { ReactNode } from 'react'
import { Logo } from '../../components/Brand'
import { CodeLines } from '../../components/CodeLines'

const sample = `def fact(n):
    if n <= 1:
        return 1
    return n * fact(n - 1)

fact(4)`

/** Two-column frame for sign in / sign up. The right side is decorative and hidden on small screens. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center">
          <Logo />
        </div>
        <main className="mx-auto my-8 flex w-full max-w-[440px] flex-1 flex-col justify-center">
          <div className="rounded-2xl border border-line bg-surface p-7 sm:p-8">
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-ink-2">{subtitle}</p>
            <div className="mt-7">{children}</div>
          </div>
        </main>
      </div>

      <aside className="relative m-4 hidden overflow-hidden rounded-3xl bg-code-bg/90 lg:flex lg:flex-col lg:justify-center lg:px-14" aria-hidden="true">
        <div className="max-w-md">
          <div className="overflow-hidden rounded-xl border border-white/10">
            <CodeLines code={sample} activeLine={4} />
            <div className="border-t border-white/10 bg-white/[0.03] px-4 py-3 font-mono text-[13px] text-code-ink">
              <p className="mb-2 font-sans text-code-dim">Call stack</p>
              {['fact(n=4)', 'fact(n=3)', 'fact(n=2)'].map((f, i) => (
                <div
                  key={f}
                  className={`mb-1 rounded-md px-3 py-1.5 ${i === 2 ? 'bg-mark text-mark-ink' : 'bg-white/5'}`}
                  style={{ marginLeft: i * 14 }}
                >
                  {f}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-8 text-2xl font-semibold leading-snug text-code-ink">
            Three calls deep and still waiting. Now you can see why.
          </p>
        </div>
      </aside>
    </div>
  )
}
