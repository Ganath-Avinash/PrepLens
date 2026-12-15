import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, Circle, Code2, Database } from 'lucide-react'
import { PageHeader } from './AppShell'
import { btn } from '../../components/ui'
import { lessons } from '../../data/lessons'
import { useAuth } from '../../lib/auth'
import { useProgress } from '../../progress/useProgress'
import { RecentActivity, StreakCard, TrackProgress } from '../../progress/widgets'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

export default function Dashboard() {
  const { user } = useAuth()
  if (!user) return null
  return <DashboardFor user={user} />
}

function DashboardFor({ user }: { user: NonNullable<ReturnType<typeof useAuth>['user']> }) {
  const progress = useProgress(user.id)
  const done = progress.completed

  // Suggest the first unfinished lesson in the learner's chosen track.
  const ordered =
    user.track === 'both' ? lessons : [...lessons].sort((a, b) => Number(b.track === user.track) - Number(a.track === user.track))
  const next = ordered.find((l) => !done.has(l.slug))
  const firstName = user.name.split(' ')[0]

  return (
    <>
      <PageHeader title={`${greeting()}, ${firstName}`} description="Pick up a lesson, or open a visualizer and paste your own code." />

      <div className="grid gap-6 px-5 py-7 sm:px-8 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        {/* Continue */}
        <section aria-labelledby="continue" className="rounded-2xl border border-line bg-surface p-6">
          <h2 id="continue" className="text-sm font-medium text-ink-3">
            {next ? 'Up next' : 'All lessons done'}
          </h2>
          {next ? (
            <>
              <p className="mt-2 text-2xl font-bold tracking-tight">{next.title}</p>
              <p className="mt-2 max-w-[55ch] text-ink-2">{next.summary}</p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <Link to={`/app/lessons/${next.slug}`} className={btn.primary}>
                  Start lesson
                </Link>
                <span className="text-sm text-ink-3">
                  {next.track === 'python' ? 'Python' : 'SQL'}, about {next.minutes} minutes
                </span>
              </div>
            </>
          ) : (
            <p className="mt-2 text-ink-2">You finished every lesson. Try your own code in a visualizer.</p>
          )}
        </section>

        {/* Progress */}
        <section aria-labelledby="progress" className="rounded-2xl border border-line bg-surface p-6">
          <div className="flex items-baseline justify-between">
            <h2 id="progress" className="text-sm font-medium text-ink-3">Your progress</h2>
            <span className="text-sm tabular-nums text-ink-2">
              {done.size} of {lessons.length}
            </span>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-paper-2" role="progressbar" aria-valuemin={0} aria-valuemax={lessons.length} aria-valuenow={done.size} aria-label="Lessons completed">
            <div className="h-full rounded-full bg-keep transition-[width]" style={{ width: `${(done.size / lessons.length) * 100}%` }} />
          </div>
          <ul className="mt-4 flex flex-col gap-1.5">
            {lessons.map((l) => (
              <li key={l.slug}>
                <Link to={`/app/lessons/${l.slug}`} className="flex items-center gap-2.5 rounded-md py-1 text-[15px] text-ink-2 hover:text-ink">
                  {done.has(l.slug) ? (
                    <CheckCircle2 className="size-4 text-keep" aria-label="Done" />
                  ) : (
                    <Circle className="size-4 text-ink-3" aria-label="Not started" />
                  )}
                  {l.title}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        {/* Streak, per-track progress, recent activity */}
        <div className="grid gap-6 md:grid-cols-2 xl:col-span-2 xl:grid-cols-3">
          <StreakCard p={progress} />
          <TrackProgress p={progress} />
          <div className="md:col-span-2 xl:col-span-1">
            <RecentActivity p={progress} limit={5} />
          </div>
        </div>

        {/* Tools */}
        <section aria-labelledby="tools" className="xl:col-span-2">
          <h2 id="tools" className="mb-3 text-sm font-medium text-ink-3">Playgrounds</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <ToolLink
              to="/app/dsa/playground"
              icon={<Code2 />}
              title="DSA playground"
              body="Step through any program. See variables, the call stack and objects on the heap."
            />
            <ToolLink
              to="/app/dbms/playground"
              icon={<Database />}
              title="DBMS playground"
              body="Run a query on the sample school database and see the table after every clause."
            />
          </div>
        </section>
      </div>
    </>
  )
}

function ToolLink({ to, icon, title, body }: { to: string; icon: ReactNode; title: string; body: string }) {
  return (
    <Link
      to={to}
      className="group flex items-start gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink-3"
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-code-bg text-mark [&>svg]:size-5" aria-hidden="true">
        {icon}
      </span>
      <span className="flex-1">
        <span className="flex items-center gap-1.5 font-semibold">
          {title}
          <ArrowUpRight className="size-4 text-ink-3 transition-colors group-hover:text-ink" aria-hidden="true" />
        </span>
        <span className="mt-1 block text-ink-2">{body}</span>
      </span>
    </Link>
  )
}
