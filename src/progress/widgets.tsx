import { useState } from 'react'
import type { ReactNode } from 'react'
import { BookOpenCheck, Code2, Database, Flame, ListChecks, Play, RotateCcw, Trophy } from 'lucide-react'
import { btn } from '../components/ui'
import type { Activity, ProgressSummary } from './store'
import { resetProgress } from './store'

const card = 'rounded-2xl border border-line bg-surface p-6'
const trackName = { python: 'DSA (Python)', sql: 'DBMS (SQL)' } as const

function plural(n: number, word: string) {
  return `${n} ${word}${n === 1 ? '' : 's'}`
}

export function StreakCard({ p }: { p: ProgressSummary }) {
  const { current, best, activeToday, week } = p.streak
  return (
    <section aria-labelledby="streak" className={card}>
      <div className="flex items-baseline justify-between">
        <h2 id="streak" className="text-sm font-medium text-ink-3">Daily streak</h2>
        <span className="text-sm text-ink-3">Best {plural(best, 'day')}</span>
      </div>
      <p className="mt-2 flex items-center gap-2 text-3xl font-bold tracking-tight tabular-nums">
        <Flame className={`size-7 ${current ? 'text-drop' : 'text-ink-3'}`} aria-hidden="true" />
        {plural(current, 'day')}
      </p>
      <p className="mt-1 text-sm text-ink-2">
        {activeToday
          ? 'You studied today. Come back tomorrow to keep it going.'
          : current
            ? 'Do a lesson, quiz or run today to keep your streak.'
            : 'Finish a lesson, take a quiz or run some code to start a streak.'}
      </p>
      <ol className="mt-4 flex gap-1.5" aria-label="Last 7 days">
        {week.map(({ day, active }) => {
          const label = new Date(`${day}T12:00:00`).toLocaleDateString(undefined, { weekday: 'short' })
          return (
            <li key={day} className="flex flex-1 flex-col items-center gap-1">
              <span
                role="img"
                className={`h-2.5 w-full rounded-full ${active ? 'bg-keep' : 'bg-paper-2'}`}
                aria-label={`${label}: ${active ? 'active' : 'no activity'}`}
              />
              <span className="text-[11px] text-ink-3" aria-hidden="true">{label.slice(0, 2)}</span>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function TrackProgress({ p }: { p: ProgressSummary }) {
  return (
    <section aria-labelledby="tracks" className={card}>
      <h2 id="tracks" className="text-sm font-medium text-ink-3">Completed per track</h2>
      <div className="mt-4 flex flex-col gap-4">
        {p.tracks.map((t) => (
          <div key={t.track}>
            <div className="flex items-center justify-between text-[15px]">
              <span className="flex items-center gap-2 font-medium">
                {t.track === 'python' ? <Code2 className="size-4 text-ink-3" aria-hidden="true" /> : <Database className="size-4 text-ink-3" aria-hidden="true" />}
                {trackName[t.track]}
              </span>
              <span className="tabular-nums text-ink-2">{t.done} of {t.total}</span>
            </div>
            <div
              className="mt-2 h-2 overflow-hidden rounded-full bg-paper-2"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={t.total}
              aria-valuenow={t.done}
              aria-label={`${trackName[t.track]} lessons completed`}
            >
              <div className="h-full rounded-full bg-keep transition-[width]" style={{ width: `${t.total ? (t.done / t.total) * 100 : 0}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

const kindIcon: Record<Activity['kind'], ReactNode> = {
  lesson: <BookOpenCheck className="size-4 text-keep" aria-hidden="true" />,
  quiz: <ListChecks className="size-4 text-trace" aria-hidden="true" />,
  run: <Play className="size-4 text-ink-3" aria-hidden="true" />,
}

function ago(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.round(mins / 60)
  if (hrs < 24) return `${hrs} h ago`
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })
}

export function RecentActivity({ p, limit = 6 }: { p: ProgressSummary; limit?: number }) {
  const items = p.stats.activity.slice(0, limit)
  return (
    <section aria-labelledby="activity" className={card}>
      <h2 id="activity" className="text-sm font-medium text-ink-3">Recent activity</h2>
      {items.length ? (
        <ul className="mt-3 flex flex-col divide-y divide-line">
          {items.map((a) => (
            <li key={a.at + a.label} className="flex items-center gap-3 py-2 text-[15px]">
              {kindIcon[a.kind]}
              <span className="flex-1 text-ink-2">{a.label}</span>
              <time dateTime={a.at} className="shrink-0 text-sm text-ink-3">{ago(a.at)}</time>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-ink-2">Nothing yet. Your lessons, quizzes and playground runs will show up here.</p>
      )}
    </section>
  )
}

function Stat({ icon, value, label }: { icon: ReactNode; value: ReactNode; label: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <span className="text-ink-3 [&>svg]:size-4" aria-hidden="true">{icon}</span>
      <p className="mt-2 text-2xl font-bold tabular-nums">{value}</p>
      <p className="text-sm text-ink-3">{label}</p>
    </div>
  )
}

export function StatsGrid({ p }: { p: ProgressSummary }) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Stat icon={<BookOpenCheck />} value={p.completed.size} label="Lessons done" />
      <Stat icon={<Flame />} value={p.streak.current} label={`Day streak (best ${p.streak.best})`} />
      <Stat icon={<Trophy />} value={p.quizAverage === null ? '–' : `${p.quizAverage}%`} label={`Quiz average (${p.quizzesTaken} ${p.quizzesTaken === 1 ? 'quiz' : 'quizzes'})`} />
      <Stat icon={<Play />} value={p.totalRuns} label={`Playground runs (${p.stats.runs.python} Python, ${p.stats.runs.sql} SQL)`} />
    </div>
  )
}

/** Two-step reset so one stray click cannot wipe progress. */
export function ResetProgress({ userId }: { userId: string }) {
  const [confirming, setConfirming] = useState(false)
  const [cleared, setCleared] = useState(false)
  if (confirming) {
    return (
      <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Confirm reset">
        <span className="text-sm text-ink-2">Clear all lessons, quiz scores, runs and your streak?</span>
        <button
          type="button"
          className={`${btn.outline} border-drop text-drop hover:border-drop`}
          onClick={() => {
            resetProgress(userId)
            setConfirming(false)
            setCleared(true)
          }}
        >
          Yes, reset
        </button>
        <button type="button" className={btn.ghost} onClick={() => setConfirming(false)}>Cancel</button>
      </div>
    )
  }
  return (
    <div className="flex items-center gap-3">
      <button type="button" className={btn.outline} onClick={() => { setConfirming(true); setCleared(false) }}>
        <RotateCcw className="size-4" aria-hidden="true" />
        Reset progress
      </button>
      {cleared && <p role="status" className="text-sm text-keep">Progress cleared.</p>}
    </div>
  )
}
