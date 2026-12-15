import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, CheckCircle2, Circle, Code2, Database, RotateCcw } from 'lucide-react'
import { PageHeader } from './AppShell'
import { btn } from '../../components/ui'
import { lessons } from '../../data/lessons'
import type { LessonTrack } from '../../data/lessons'
import { useAuth } from '../../lib/auth'
import { useProgress } from '../../progress/useProgress'
import { RecentActivity, StreakCard } from '../../progress/widgets'
import { useRevision } from '../../progress/useRevision'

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

const TRACKS: { track: LessonTrack; title: string; icon: ReactNode; to: string }[] = [
  { track: 'python', title: 'DSA with Python', icon: <Code2 />, to: '/app/dsa/learn' },
  { track: 'sql', title: 'DBMS with SQL', icon: <Database />, to: '/app/dbms/learn' },
]

function DashboardFor({ user }: { user: NonNullable<ReturnType<typeof useAuth>['user']> }) {
  const progress = useProgress(user.id)
  const revision = useRevision(user.id)
  const done = progress.completed

  // Suggest the first unfinished lesson in the learner's chosen track.
  const ordered =
    user.track === 'both' ? lessons : [...lessons].sort((a, b) => Number(b.track === user.track) - Number(a.track === user.track))
  const next = ordered.find((l) => !done.has(l.slug))
  const firstName = user.name.split(' ')[0]

  return (
    <>
      <PageHeader title={`${greeting()}, ${firstName}`} description="Pick up a lesson, or open a visualizer and paste your own code." />

      <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
        {/* Row 1: what to do next, and the streak. Both stretch to the same height. */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section aria-labelledby="continue" className="flex flex-col justify-between gap-6 rounded-2xl border border-line bg-surface p-6">
            <div>
              <h2 id="continue" className="text-sm font-medium text-ink-3">
                {next ? 'Up next' : 'All lessons done'}
              </h2>
              {next ? (
                <>
                  <p className="mt-2 text-2xl font-bold tracking-tight">{next.title}</p>
                  <p className="mt-2 max-w-[55ch] text-ink-2">{next.summary}</p>
                </>
              ) : (
                <p className="mt-2 text-ink-2">You finished every lesson. Try your own code in a visualizer.</p>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3">
              {next ? (
                <>
                  <Link to={`/app/lessons/${next.slug}`} className={btn.primary}>
                    Start lesson
                  </Link>
                  <span className="text-sm text-ink-3">
                    {next.track === 'python' ? 'Python' : 'SQL'}, about {next.minutes} minutes
                  </span>
                </>
              ) : (
                <Link to="/app/dsa/playground" className={btn.primary}>Open the playground</Link>
              )}
            </div>
          </section>
          <StreakCard p={progress} />
        </div>

        <RevisionStrip due={revision.due.length} upcoming={revision.upcoming.length} lessons={revision.dueLessons.map((l) => l.title)} />

        {/* Row 2: the two playgrounds. */}
        <section aria-labelledby="tools" className="flex flex-col gap-3">
          <h2 id="tools" className="text-sm font-medium text-ink-2">Playgrounds</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <ToolLink to="/app/dsa/playground" icon={<Code2 />} title="DSA playground" body="Step through any Python program. See variables, the call stack and objects." />
            <ToolLink to="/app/dbms/playground" icon={<Database />} title="DBMS playground" body="Run a query on the sample school database and see the table after every clause." />
          </div>
        </section>

        {/* Row 3: one card per track, each with its own progress and lesson list. */}
        <section aria-labelledby="tracks" className="flex flex-col gap-3">
          <h2 id="tracks" className="text-sm font-medium text-ink-2">Your lessons</h2>
          <div className="grid gap-6 md:grid-cols-2">
            {TRACKS.map(({ track, title, icon, to }) => {
              const list = lessons.filter((l) => l.track === track)
              const count = list.filter((l) => done.has(l.slug)).length
              return (
                <div key={track} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="flex items-center gap-2.5 font-semibold">
                      <span className="grid size-8 place-items-center rounded-lg bg-code-bg text-mark [&>svg]:size-4" aria-hidden="true">{icon}</span>
                      {title}
                    </h3>
                    <span className="text-sm tabular-nums text-ink-2">{count} of {list.length}</span>
                  </div>
                  <div
                    className="mt-4 h-1.5 overflow-hidden rounded-full bg-paper-2"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={list.length}
                    aria-valuenow={count}
                    aria-label={`${title} lessons completed`}
                  >
                    <div className="h-full rounded-full bg-keep transition-[width]" style={{ width: `${list.length ? (count / list.length) * 100 : 0}%` }} />
                  </div>
                  <ul className="mt-3 flex flex-1 flex-col">
                    {list.map((l) => (
                      <li key={l.slug}>
                        <Link to={`/app/lessons/${l.slug}`} className="flex items-center gap-3 rounded-lg px-2 py-1.5 text-[15px] text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink">
                          {done.has(l.slug) ? <CheckCircle2 className="size-4 shrink-0 text-keep" aria-label="Done" /> : <Circle className="size-4 shrink-0 text-ink-3" aria-label="Not started" />}
                          <span className="flex-1">{l.title}</span>
                          <span className="text-xs tabular-nums text-ink-3">{l.minutes} min</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link to={to} className="mt-3 self-start text-sm font-medium text-trace hover:underline">Open all {title} lessons</Link>
                </div>
              )
            })}
          </div>
        </section>

        <RecentActivity p={progress} limit={5} />
      </div>
    </>
  )
}

function ToolLink({ to, icon, title, body }: { to: string; icon: ReactNode; title: string; body: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-code-bg text-mark [&>svg]:size-5" aria-hidden="true">
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 font-semibold">
          {title}
          <ArrowUpRight className="size-4 text-ink-3 transition-colors group-hover:text-ink" aria-hidden="true" />
        </span>
        <span className="mt-0.5 block text-[15px] text-ink-2">{body}</span>
      </span>
    </Link>
  )
}

/** Spaced-repetition reminder: how many missed quiz questions are due today. */
function RevisionStrip({ due, upcoming, lessons }: { due: number; upcoming: number; lessons: string[] }) {
  return (
    <section aria-labelledby="revision" className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-surface px-5 py-4">
      <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${due ? 'bg-mark text-mark-ink' : 'bg-code-bg text-mark'}`} aria-hidden="true">
        <RotateCcw className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="revision" className="font-semibold">
          {due ? `${due} ${due === 1 ? 'question' : 'questions'} due today` : 'Nothing to revise today'}
        </h2>
        <p className="truncate text-sm text-ink-2">
          {due
            ? `From ${lessons.slice(0, 3).join(', ')}${lessons.length > 3 ? ` and ${lessons.length - 3} more` : ''}.`
            : upcoming
              ? `${upcoming} missed ${upcoming === 1 ? 'question is' : 'questions are'} scheduled for later.`
              : 'Quiz questions you miss come back after 1, 3 and 7 days.'}
        </p>
      </div>
      <Link to="/app/revision" className={due ? btn.primary : btn.outline}>
        {due ? 'Start revision' : 'Open revision'}
      </Link>
    </section>
  )
}
