import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Database, Footprints, Layers, Undo2 } from 'lucide-react'
import { Logo } from '../components/Brand'
import { TraceDemo } from '../components/TraceDemo'
import { SqlStagesDemo } from '../components/SqlStagesDemo'
import { Pricing } from '../components/Pricing'
import { btn } from '../components/ui'
import { lessons } from '../data/lessons'
import { useAuth } from '../lib/auth'

export default function Landing() {
  const { user } = useAuth()
  return (
    <div className="min-h-dvh text-ink">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-surface focus:px-3 focus:py-2">
        Skip to content
      </a>
      <SiteHeader signedIn={!!user} />

      <main id="main">
        {/* ---------- Hero ---------- */}
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 md:pt-20 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14">
            <div>
              <h1 className="max-w-[13ch] text-[2.75rem] font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
                Watch your <span className="hl">code</span> run, one line at a time.
              </h1>
              <p className="mt-6 max-w-[46ch] text-lg leading-relaxed text-ink-2">
                Step through Python and SQL and see every variable, every function call and every row change.
                Made for students getting ready for exams and coding interviews.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={user ? '/app' : '/signup'} className={`${btn.primary} ${btn.lg}`}>
                  {user ? 'Open your dashboard' : 'Start learning free'}
                </Link>
                <Link to="/app/dbms/playground" className={`${btn.outline} ${btn.lg}`}>
                  Try the visualizer
                </Link>
              </div>
              <p className="mt-5 text-sm text-ink-3">Runs in your browser, with nothing to install.</p>
              <p className="mt-1 text-sm text-ink-3">Best experienced on a laptop or tablet, or a larger screen.</p>
            </div>
            <TraceDemo />
          </div>
        </section>

        {/* ---------- What you see ---------- */}
        <section className="border-b border-line">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div>
              <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                Stop running code in your <span className="hl">head.</span>
              </h2>
              <p className="mt-4 max-w-[44ch] text-lg leading-relaxed text-ink-2">
                Most mistakes in exams and interviews come from guessing what a loop or a query does. YourPrepBuddy
                shows you, so you can check your mental model against the real thing.
              </p>
            </div>
            <dl className="grid gap-x-10 gap-y-8 sm:grid-cols-2">
              <Feature icon={<Footprints />} title="Every step, every variable">
                The line about to run is highlighted, and every variable shows its value at that exact moment.
              </Feature>
              <Feature icon={<Layers />} title="The call stack, drawn">
                Recursion stops being magic when you can see each call waiting for the one below it.
              </Feature>
              <Feature icon={<Undo2 />} title="Step back as well as forward">
                Missed what changed? Go back one step, or drag the slider to any point in the run.
              </Feature>
              <Feature icon={<Database />} title="SQL in the order it really runs">
                FROM, then WHERE, then SELECT. See the table after each clause and which rows were dropped.
              </Feature>
            </dl>
          </div>
        </section>

        {/* ---------- How it works ---------- */}
        <section id="how" className="scroll-mt-20 border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How it <span className="hl">works</span></h2>
            <ol className="mt-10 grid gap-10 md:grid-cols-3">
              {[
                ['Paste your code', 'Bring a homework problem, an interview question, or start from one of the examples.'],
                ['Press Visualize', 'Your code runs in the browser and every step is recorded. No account needed to try it.'],
                ['Step through and ask why', 'Move forward and back, and ask the tutor to explain any step in plain words.'],
              ].map(([title, body], idx) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-ink font-bold tabular-nums">
                    {idx + 1}
                  </span>
                  <div>
                    <h3 className="text-lg font-semibold">{title}</h3>
                    <p className="mt-1.5 leading-relaxed text-ink-2">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ---------- SQL ---------- */}
        <section id="sql" className="scroll-mt-20 border-b border-line">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="max-w-2xl">
              <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                SQL runs in a <span className="hl">different order</span> than you write it.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-ink-2">
                You write SELECT first, but the database reads it nearly last. Click each clause to see the table at
                that point.
              </p>
            </div>
            <div className="mt-10">
              <SqlStagesDemo />
            </div>
          </div>
        </section>

        {/* ---------- Lessons ---------- */}
        <section id="lessons" className="scroll-mt-20 border-b border-line bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Lessons to <span className="hl">start with</span></h2>
                <p className="mt-4 text-lg leading-relaxed text-ink-2">
                  Each one is a short explanation, a program to step through, and a question to check you got it.
                </p>
              </div>
              <Link to={user ? '/app/lessons' : '/signup'} className={btn.outline}>
                See all lessons
              </Link>
            </div>
            <ul className="mt-10 divide-y divide-line border-y border-line">
              {lessons.map((l) => (
                <li key={l.slug} className="grid gap-1 py-5 sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-baseline sm:gap-6">
                  <span className="text-sm font-medium text-ink-3">{l.track === 'python' ? 'Python' : 'SQL'}</span>
                  <div>
                    <h3 className="text-lg font-semibold">{l.title}</h3>
                    <p className="mt-1 max-w-[60ch] text-ink-2">{l.summary}</p>
                  </div>
                  <span className="text-sm tabular-nums text-ink-3">{l.minutes} min</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <Pricing />

        {/* ---------- Closing call to action ---------- */}
        <section>
          <div className="mx-auto max-w-6xl px-5 py-24 text-center">
            <h2 className="mx-auto max-w-[20ch] text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-5xl">
              Your <span className="hl">next exam</span> has code on it. Practice by watching it run.
            </h2>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to={user ? '/app' : '/signup'} className={`${btn.ink} ${btn.lg}`}>
                {user ? 'Open your dashboard' : 'Create a free account'}
              </Link>
              {!user && (
                <Link to="/signin" className={`${btn.ghost} ${btn.lg}`}>
                  I already have an account
                </Link>
              )}
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}

function Feature({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div>
      <dt className="flex items-center gap-2.5 text-lg font-semibold">
        <span className="text-trace [&>svg]:size-5" aria-hidden="true">
          {icon}
        </span>
        {title}
      </dt>
      <dd className="mt-2 leading-relaxed text-ink-2">{children}</dd>
    </div>
  )
}

export function SiteHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="sticky top-0 z-40 px-3 pt-3 sm:px-5">
      <div className="glass-nav mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 rounded-2xl pl-4 pr-2.5">
        <Logo />
        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          <a href="/#how" className={btn.ghost}>How it works</a>
          <a href="/#sql" className={btn.ghost}>SQL</a>
          <a href="/#lessons" className={btn.ghost}>Lessons</a>
          <a href="/#plans" className={btn.ghost}>Plans</a>
        </nav>
        <div className="flex items-center gap-1.5">
          {signedIn ? (
            <Link to="/app" className={btn.primary}>Dashboard</Link>
          ) : (
            <>
              <Link to="/signin" className={`${btn.ghost} hidden sm:inline-flex`}>Sign in</Link>
              <Link to="/signup" className={btn.primary}>Start free</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5 px-5 py-8 text-sm text-ink-2">
        <Logo />
        <p className="text-center">Built by Ganath Avinash G R and Mithra H.<br />&copy; 2026 YourPrepBuddy. All rights reserved.</p>
        <nav aria-label="Footer" className="flex gap-5">
          <Link to="/app/dsa/playground" className="hover:text-ink">Python visualizer</Link>
          <Link to="/app/dbms/playground" className="hover:text-ink">SQL visualizer</Link>
          <Link to="/signin" className="hover:text-ink">Sign in</Link>
        </nav>
      </div>
    </footer>
  )
}
