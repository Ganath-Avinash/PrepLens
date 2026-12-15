import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, Bookmark, CheckCircle2, Circle, Code2, Database, RotateCcw } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { ROADMAP } from '../../../data/interviewRoadmap'
import type { RoadmapStep } from '../../../data/interviewRoadmap'
import { lessonBySlug } from '../../../data/lessons'
import type { LessonTrack } from '../../../data/lessons'
import { useAuth } from '../../../lib/auth'
import { CHANGE_EVENT } from '../../../progress/store'
import { getTicked, setTicked } from '../../../progress/interview'
import { getSaved } from '../../../progress/saved'
import { useProgress } from '../../../progress/useProgress'
import { useRevision } from '../../../progress/useRevision'

const TRACKS: LessonTrack[] = ['python', 'sql']
const ICON: Record<LessonTrack, ReactNode> = { python: <Code2 />, sql: <Database /> }

export default function InterviewHub() {
  const { user } = useAuth()
  if (!user) return null
  return <HubFor userId={user.id} />
}

function useTicked(userId: string) {
  const [ticked, setState] = useState(() => new Set(getTicked(userId)))
  useEffect(() => {
    const refresh = () => setState(new Set(getTicked(userId)))
    window.addEventListener(CHANGE_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [userId])
  return ticked
}

function HubFor({ userId }: { userId: string }) {
  const progress = useProgress(userId)
  const revision = useRevision(userId)
  const ticked = useTicked(userId)
  const savedCount = getSaved(userId).length

  const lessonsDone = (s: RoadmapStep) => s.lessons.every((slug) => progress.completed.has(slug))
  const isDone = (s: RoadmapStep) => ticked.has(s.id) || lessonsDone(s)
  const counts = TRACKS.map((t) => ({ track: t, done: ROADMAP[t].steps.filter(isDone).length, total: ROADMAP[t].steps.length }))
  const allDone = counts.reduce((n, c) => n + c.done, 0)
  const allTotal = counts.reduce((n, c) => n + c.total, 0)

  return (
    <>
      <PageHeader
        title="Interview prep"
        description="One place to get ready for coding and SQL rounds: a roadmap for each track, your progress, and question libraries to practise with."
      />
      <div className="flex flex-col gap-6 px-5 py-6 sm:px-8">
        {/* Row 1: readiness and the things that keep it fresh */}
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <section aria-labelledby="ready" className="rounded-2xl border border-line bg-surface p-6">
            <h2 id="ready" className="text-sm font-medium text-ink-3">Roadmap progress</h2>
            <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums">
              {allDone} <span className="text-lg font-medium text-ink-2">of {allTotal} steps</span>
            </p>
            <div className="mt-4 flex flex-col gap-3">
              {counts.map((c) => (
                <div key={c.track}>
                  <div className="flex justify-between text-sm">
                    <span className="text-ink-2">{ROADMAP[c.track].title}</span>
                    <span className="tabular-nums text-ink-3">{c.done} of {c.total}</span>
                  </div>
                  <div
                    className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-paper-2"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={c.total}
                    aria-valuenow={c.done}
                    aria-label={`${ROADMAP[c.track].title} roadmap`}
                  >
                    <div className="h-full rounded-full bg-keep transition-[width]" style={{ width: `${(c.done / c.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-ink-3">
              A step is done when its lessons are done, or when you tick it yourself.
              {progress.quizAverage !== null && ` Your quiz average is ${progress.quizAverage}%.`}
            </p>
          </section>

          <section aria-labelledby="sharp" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
            <h2 id="sharp" className="text-sm font-medium text-ink-3">Keep it fresh</h2>
            <SideLink to="/app/revision" icon={<RotateCcw />} title={revision.due.length ? `${revision.due.length} to revise today` : 'Revision'} body={revision.due.length ? 'Missed quiz questions, due now.' : 'Missed questions return after 1, 3 and 7 days.'} />
            <SideLink to="/app/saved" icon={<Bookmark />} title={`Saved runs (${savedCount})`} body="Your own solutions, ready to reopen and explain." />
          </section>
        </div>

        {/* Row 2: the question libraries */}
        <section aria-labelledby="libraries" className="flex flex-col gap-3">
          <h2 id="libraries" className="text-sm font-medium text-ink-2">Question libraries</h2>
          <div className="grid gap-6 md:grid-cols-2">
            <LibraryCard to={ROADMAP.python.library} icon={ICON.python} title="Python interview questions" body="Classic coding-round problems, each one you can step through in the DSA playground." />
            <LibraryCard to={ROADMAP.sql.library} icon={ICON.sql} title="SQL interview questions" body="Common SQL round queries on the sample database, with the result after every clause." />
          </div>
        </section>

        {/* Row 3: the roadmaps */}
        <section aria-labelledby="roadmaps" className="flex flex-col gap-3">
          <h2 id="roadmaps" className="text-sm font-medium text-ink-2">Roadmaps</h2>
          <div className="grid gap-6 xl:grid-cols-2">
            {TRACKS.map((t) => (
              <div key={t} className="flex flex-col rounded-2xl border border-line bg-surface p-5">
                <h3 className="flex items-center gap-2.5 font-semibold">
                  <span className="grid size-8 place-items-center rounded-lg bg-code-bg text-mark [&>svg]:size-4" aria-hidden="true">{ICON[t]}</span>
                  {ROADMAP[t].title}
                </h3>
                <p className="mt-2 text-sm text-ink-2">{ROADMAP[t].blurb}</p>
                <ol className="mt-4 flex flex-col">
                  {ROADMAP[t].steps.map((s, i) => (
                    <Step
                      key={s.id}
                      n={i + 1}
                      step={s}
                      track={t}
                      done={isDone(s)}
                      auto={lessonsDone(s)}
                      completed={progress.completed}
                      ticked={ticked.has(s.id)}
                      onTick={(on) => setTicked(userId, s.id, on)}
                    />
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  )
}

function Step({ n, step, track, done, auto, completed, ticked, onTick }: {
  n: number
  step: RoadmapStep
  track: LessonTrack
  done: boolean
  auto: boolean
  completed: Set<string>
  ticked: boolean
  onTick: (on: boolean) => void
}) {
  return (
    <li className="flex gap-3 border-t border-line py-3 first:border-t-0 first:pt-0">
      <span
        className={`mt-0.5 grid size-6 shrink-0 place-items-center rounded-full text-xs font-semibold tabular-nums ${done ? 'bg-keep text-white' : 'border border-line text-ink-3'}`}
        aria-label={done ? 'Done' : `Step ${n}`}
      >
        {done ? <CheckCircle2 className="size-4" aria-hidden="true" /> : n}
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{step.title}</p>
        <p className="text-sm text-ink-2">{step.ask}</p>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm">
          {step.lessons.map((slug) => {
            const l = lessonBySlug(slug)
            if (!l) return null
            return (
              <Link key={slug} to={`/app/lessons/${slug}`} className="flex items-center gap-1.5 text-ink-2 hover:text-ink">
                {completed.has(slug) ? <CheckCircle2 className="size-3.5 text-keep" aria-label="Done" /> : <Circle className="size-3.5 text-ink-3" aria-label="Not done" />}
                {l.title}
              </Link>
            )
          })}
          <Link to={`/app/gallery?track=${track}&topic=${encodeURIComponent(step.topic)}`} className="font-medium text-trace hover:underline">
            Practice examples
          </Link>
          {!auto && (
            <label className="ml-auto flex cursor-pointer items-center gap-1.5 text-ink-3 hover:text-ink">
              <input type="checkbox" checked={ticked} onChange={(e) => onTick(e.target.checked)} className="size-4 accent-[var(--keep)]" />
              I can do this
            </label>
          )}
        </div>
      </div>
    </li>
  )
}

function LibraryCard({ to, icon, title, body }: { to: string; icon: ReactNode; title: string; body: string }) {
  return (
    <Link to={to} className="group flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-code-bg text-mark [&>svg]:size-5" aria-hidden="true">{icon}</span>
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

function SideLink({ to, icon, title, body }: { to: string; icon: ReactNode; title: string; body: string }) {
  return (
    <Link to={to} className="flex items-center gap-3 rounded-xl px-2 py-2 transition-colors hover:bg-paper-2">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-code-bg text-mark [&>svg]:size-4" aria-hidden="true">{icon}</span>
      <span className="min-w-0">
        <span className="block font-medium">{title}</span>
        <span className="block text-sm text-ink-2">{body}</span>
      </span>
    </Link>
  )
}
