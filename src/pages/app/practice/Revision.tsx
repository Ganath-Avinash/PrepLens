import { useState } from 'react'
import { Link } from 'react-router-dom'
import { CalendarClock, CheckCircle2, RotateCcw, XCircle } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { btn } from '../../../components/ui'
import { Quiz } from '../../../components/Quiz'
import { lessonBySlug } from '../../../data/lessons'
import { isGuest, useAuth } from '../../../lib/auth'
import { PlanNote } from '../../../components/PlanNote'
import { INTERVALS, questionFor, recordReview } from '../../../progress/revision'
import { useRevision } from '../../../progress/useRevision'

export default function Revision() {
  const { user } = useAuth()
  if (!user) return null
  if (isGuest(user)) {
    return (
      <>
        <PageHeader title="Revision" description="Quiz questions you missed come back here after 1, 3 and 7 days." />
        <div className="px-5 py-6 sm:px-8">
          <PlanNote plan="guest">The revision queue needs an account, so your missed questions can be remembered.</PlanNote>
        </div>
      </>
    )
  }
  return <RevisionFor userId={user.id} />
}

function when(day: string) {
  const [y, m, d] = day.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  const diff = Math.round((date.getTime() - new Date(new Date().toDateString()).getTime()) / 86400000)
  if (diff <= 0) return 'today'
  if (diff === 1) return 'tomorrow'
  return `in ${diff} days, ${date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}`
}

function RevisionFor({ userId }: { userId: string }) {
  const summary = useRevision(userId)
  // Freeze today's set when the page opens, so answered cards stay put and show their result.
  // Answered items leave the due list, but stay on screen until the page closes.
  const [sessionItems] = useState(() => summary.due)
  const [results, setResults] = useState<Record<string, { ok: boolean; text: string }>>({})
  const left = summary.due.filter((i) => !results[i.id]).length

  return (
    <>
      <PageHeader
        title="Revision"
        description={`Quiz questions you missed come back here after 1, 3 and 7 days. Get one right at every step and it is retired.`}
      />
      <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <Stat label="Due today" value={left} />
          <Stat label="Coming up" value={summary.upcoming.length} />
          <Stat label="In the queue" value={summary.total} />
        </div>

        {sessionItems.length > 0 ? (
          <section aria-labelledby="due" className="flex flex-col gap-4">
            <h2 id="due" className="text-sm font-medium text-ink-2">Due today</h2>
            {sessionItems.map((item, n) => {
              const q = questionFor(item)
              const lesson = lessonBySlug(item.slug)
              if (!q) return null
              return (
                <article key={item.id} className="rounded-2xl border border-line bg-surface p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-3">
                    <Link to={`/app/lessons/${item.slug}`} className="font-medium hover:text-ink">
                      {lesson?.track === 'sql' ? 'SQL' : 'Python'} · {lesson?.title ?? item.slug}
                    </Link>
                    <span>Step {Math.min(item.stage + 1, INTERVALS.length)} of {INTERVALS.length} · missed {item.misses} {item.misses === 1 ? 'time' : 'times'}</span>
                  </div>
                  <Quiz
                    questions={[q]}
                    start={n + 1}
                    showScore={false}
                    onAnswer={(_, correct) => {
                      const r = recordReview(userId, item.id, correct)
                      setResults((m) => ({
                        ...m,
                        [item.id]: {
                          ok: correct,
                          text: r.retired ? 'Right at every step. This one is retired.' : correct ? `Right. It comes back ${when(r.due!)}.` : `Not this time. It comes back ${when(r.due!)} and starts over.`,
                        },
                      }))
                    }}
                  />
                  {results[item.id] && (
                    <p role="status" className="mt-3 flex items-center gap-2 text-sm font-medium">
                      {results[item.id].ok ? <CheckCircle2 className="size-4 text-keep" aria-hidden="true" /> : <XCircle className="size-4 text-drop" aria-hidden="true" />}
                      {results[item.id].text}
                    </p>
                  )}
                </article>
              )
            })}
          </section>
        ) : (
          <section className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-ink-3/50 bg-surface p-6">
            <RotateCcw className="size-5 text-ink-3" aria-hidden="true" />
            <p className="font-semibold">Nothing due today.</p>
            <p className="max-w-[60ch] text-ink-2">
              {summary.total
                ? 'Your missed questions are waiting out their gap. Check back when one is due.'
                : 'When you miss a lesson quiz question, it lands here and comes back after 1, 3 and 7 days until you have it.'}
            </p>
            <Link to="/app/gallery?kind=lesson" className={btn.outline}>Pick a lesson</Link>
          </section>
        )}

        {summary.upcoming.length > 0 && (
          <section aria-labelledby="upcoming" className="flex flex-col gap-3">
            <h2 id="upcoming" className="text-sm font-medium text-ink-2">Coming up</h2>
            <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
              {summary.upcoming.map((item) => (
                <li key={item.id} className="flex items-center gap-3 px-4 py-3 text-[15px]">
                  <CalendarClock className="size-4 shrink-0 text-ink-3" aria-hidden="true" />
                  <span className="min-w-0 flex-1 truncate">{item.q}</span>
                  <span className="shrink-0 text-sm text-ink-3">{when(item.due)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  )
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <p className="text-sm text-ink-3">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums">{value}</p>
    </div>
  )
}
