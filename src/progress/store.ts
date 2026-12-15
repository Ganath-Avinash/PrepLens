/*
  Learner progress, kept per user in localStorage (no backend).

  Completed lessons stay under the older `ypb-progress-<id>` key so the
  lessons list keeps working; everything else (quiz scores, playground runs,
  active days for the streak, recent activity) lives under `ypb-stats-<id>`.

  Writers that do not have the user at hand (the playgrounds) use the
  signed-in session id from localStorage, the same key auth.tsx writes.
*/
import { lessons } from '../data/lessons'
import type { LessonTrack } from '../data/lessons'

export type ActivityKind = 'lesson' | 'quiz' | 'run'

export interface Activity {
  kind: ActivityKind
  track: LessonTrack
  label: string
  at: string // ISO time
}

export interface QuizResult {
  best: number
  last: number
  total: number
  attempts: number
}

export interface Stats {
  quizzes: Record<string, QuizResult>
  runs: Record<LessonTrack, number>
  /** Local dates (YYYY-MM-DD) with any activity, oldest first. */
  days: string[]
  activity: Activity[]
}

const SESSION_KEY = 'ypb-session'
const MAX_ACTIVITY = 30
const MAX_DAYS = 400
export const CHANGE_EVENT = 'ypb-progress-change'

const statsKey = (userId: string) => `ypb-stats-${userId}`
const lessonsKey = (userId: string) => `ypb-progress-${userId}`

const empty = (): Stats => ({ quizzes: {}, runs: { python: 0, sql: 0 }, days: [], activity: [] })

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

export function currentUserId(): string | null {
  try {
    return localStorage.getItem(SESSION_KEY)
  } catch {
    return null
  }
}

/** Local calendar date, so a streak follows the learner's own midnight. */
export function dayKey(d: Date = new Date()): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function getStats(userId: string): Stats {
  const s = read<Partial<Stats>>(statsKey(userId), {})
  const base = empty()
  return {
    quizzes: s.quizzes ?? base.quizzes,
    runs: { ...base.runs, ...s.runs },
    days: Array.isArray(s.days) ? s.days : base.days,
    activity: Array.isArray(s.activity) ? s.activity : base.activity,
  }
}

export function getCompletedLessons(userId: string): string[] {
  return read<string[]>(lessonsKey(userId), [])
}

function notify() {
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

function update(userId: string, change: (s: Stats) => void, activity?: Omit<Activity, 'at'>) {
  const s = getStats(userId)
  change(s)
  const today = dayKey()
  if (s.days[s.days.length - 1] !== today) s.days = [...s.days.filter((d) => d !== today), today].slice(-MAX_DAYS)
  if (activity) s.activity = [{ ...activity, at: new Date().toISOString() }, ...s.activity].slice(0, MAX_ACTIVITY)
  try {
    localStorage.setItem(statsKey(userId), JSON.stringify(s))
  } catch {
    /* storage full or blocked: progress is a nice-to-have, never break the page */
  }
  notify()
}

const lessonTitle = (slug: string) => lessons.find((l) => l.slug === slug)

/* ---------- writers ---------- */

export function recordLessonDone(userId: string, slug: string) {
  const l = lessonTitle(slug)
  update(userId, () => {}, { kind: 'lesson', track: l?.track ?? 'python', label: `Finished ${l?.title ?? slug}` })
}

export function recordQuiz(userId: string, slug: string, score: number, total: number) {
  const l = lessonTitle(slug)
  update(
    userId,
    (s) => {
      const prev = s.quizzes[slug]
      s.quizzes[slug] = {
        best: Math.max(prev?.best ?? 0, score),
        last: score,
        total,
        attempts: (prev?.attempts ?? 0) + 1,
      }
    },
    { kind: 'quiz', track: l?.track ?? 'python', label: `Scored ${score}/${total} on the ${l?.title ?? slug} quiz` },
  )
}

/** Called by the playgrounds after a run the learner asked for. */
export function recordRun(track: LessonTrack) {
  const userId = currentUserId()
  if (!userId) return
  update(
    userId,
    (s) => {
      s.runs[track] = (s.runs[track] ?? 0) + 1
    },
    { kind: 'run', track, label: track === 'python' ? 'Ran code in the DSA playground' : 'Ran a query in the DBMS playground' },
  )
}

export function resetProgress(userId: string) {
  localStorage.removeItem(statsKey(userId))
  localStorage.removeItem(lessonsKey(userId))
  localStorage.removeItem(`ypb-review-${userId}`)
  notify()
}

/* ---------- derived numbers ---------- */

function shift(day: string, by: number): string {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + by))
}

export interface Streak {
  current: number
  best: number
  activeToday: boolean
  /** The last 7 days, oldest first, with whether each had activity. */
  week: { day: string; active: boolean }[]
}

export function getStreak(days: string[], today: string = dayKey()): Streak {
  const set = new Set(days)
  const activeToday = set.has(today)
  // A streak survives until the end of today even if today has no activity yet.
  let cursor = activeToday ? today : shift(today, -1)
  let current = 0
  while (set.has(cursor)) {
    current++
    cursor = shift(cursor, -1)
  }
  let best = 0
  let run = 0
  let prev = ''
  for (const d of [...set].sort()) {
    run = prev && shift(prev, 1) === d ? run + 1 : 1
    best = Math.max(best, run)
    prev = d
  }
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = shift(today, i - 6)
    return { day, active: set.has(day) }
  })
  return { current, best: Math.max(best, current), activeToday, week }
}

export interface TrackSummary {
  track: LessonTrack
  done: number
  total: number
}

export function summarize(userId: string) {
  const stats = getStats(userId)
  const completed = new Set(getCompletedLessons(userId))
  const tracks: TrackSummary[] = (['python', 'sql'] as const).map((track) => {
    const inTrack = lessons.filter((l) => l.track === track)
    return { track, done: inTrack.filter((l) => completed.has(l.slug)).length, total: inTrack.length }
  })
  const quizList = Object.values(stats.quizzes)
  const quizAverage = quizList.length
    ? Math.round((quizList.reduce((sum, q) => sum + q.best / Math.max(q.total, 1), 0) / quizList.length) * 100)
    : null
  return {
    stats,
    completed,
    tracks,
    streak: getStreak(stats.days),
    quizzesTaken: quizList.length,
    quizAverage,
    totalRuns: stats.runs.python + stats.runs.sql,
  }
}

export type ProgressSummary = ReturnType<typeof summarize>
