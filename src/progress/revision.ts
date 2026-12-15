/*
  Revision queue (spaced repetition), per user in localStorage under `ypb-review-<id>`.

  A quiz question answered wrong joins the queue and comes back 1 day later.
  Each right answer on the Revision page pushes it further out: 1, then 3, then 7 days.
  A right answer at the 7-day step retires it. A wrong answer at any step starts it over at 1 day.
*/
import { lessonContent } from '../data/lessonContent'
import { lessonBySlug } from '../data/lessons'
import type { QuizQuestion } from '../components/Quiz'
import { CHANGE_EVENT, dayKey } from './store'

export const INTERVALS = [1, 3, 7] as const

export interface ReviewItem {
  /** `<lesson slug>#<question index>` */
  id: string
  slug: string
  /** Question text when it was missed, so an edited quiz can still be matched. */
  q: string
  /** Index into INTERVALS: which gap it is waiting out now. */
  stage: number
  /** Local date (YYYY-MM-DD) it is due on. */
  due: string
  misses: number
}

const key = (userId: string) => `ypb-review-${userId}`

export function getQueue(userId: string): ReviewItem[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key(userId)) ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function save(userId: string, items: ReviewItem[]) {
  try {
    localStorage.setItem(key(userId), JSON.stringify(items))
  } catch {
    /* storage blocked: revision is a nice-to-have */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

export function addDays(days: number, from: Date = new Date()): string {
  return dayKey(new Date(from.getFullYear(), from.getMonth(), from.getDate() + days))
}

/** The question an item points at, or undefined if the lesson or question is gone. */
export function questionFor(item: Pick<ReviewItem, 'slug' | 'q' | 'id'>): QuizQuestion | undefined {
  const quiz = lessonContent[item.slug]?.quiz
  if (!quiz) return undefined
  const index = Number(item.id.split('#')[1])
  return quiz[index]?.q === item.q ? quiz[index] : quiz.find((x) => x.q === item.q)
}

/** Called from a lesson quiz. Only misses matter there: they start (or restart) the 1-3-7 cycle. */
export function recordLessonAnswer(userId: string, slug: string, index: number, question: QuizQuestion, correct: boolean) {
  if (correct) return
  const id = `${slug}#${index}`
  const items = getQueue(userId)
  const existing = items.find((i) => i.id === id)
  const next: ReviewItem = { id, slug, q: question.q, stage: 0, due: addDays(INTERVALS[0]), misses: (existing?.misses ?? 0) + 1 }
  save(userId, [...items.filter((i) => i.id !== id), next])
}

/** Called from the Revision page. Returns what happened, for the message under the question. */
export function recordReview(userId: string, id: string, correct: boolean): { retired: boolean; due?: string; days?: number } {
  const items = getQueue(userId)
  const item = items.find((i) => i.id === id)
  if (!item) return { retired: true }
  if (!correct) {
    const updated = { ...item, stage: 0, due: addDays(INTERVALS[0]), misses: item.misses + 1 }
    save(userId, items.map((i) => (i.id === id ? updated : i)))
    return { retired: false, due: updated.due, days: INTERVALS[0] }
  }
  const stage = item.stage + 1
  if (stage >= INTERVALS.length) {
    save(userId, items.filter((i) => i.id !== id))
    return { retired: true }
  }
  const updated = { ...item, stage, due: addDays(INTERVALS[stage]) }
  save(userId, items.map((i) => (i.id === id ? updated : i)))
  return { retired: false, due: updated.due, days: INTERVALS[stage] }
}

export function removeFromQueue(userId: string, id: string) {
  save(userId, getQueue(userId).filter((i) => i.id !== id))
}

export interface RevisionSummary {
  due: ReviewItem[]
  upcoming: ReviewItem[]
  total: number
  /** Lessons with at least one question due, in queue order. */
  dueLessons: { slug: string; title: string; count: number }[]
}

export function summarizeRevision(userId: string, today: string = dayKey()): RevisionSummary {
  // Drop entries whose lesson or question no longer exists.
  const items = getQueue(userId).filter((i) => questionFor(i))
  const due = items.filter((i) => i.due <= today).sort((a, b) => a.due.localeCompare(b.due))
  const upcoming = items.filter((i) => i.due > today).sort((a, b) => a.due.localeCompare(b.due))
  const bySlug = new Map<string, number>()
  for (const i of due) bySlug.set(i.slug, (bySlug.get(i.slug) ?? 0) + 1)
  const dueLessons = [...bySlug].map(([slug, count]) => ({ slug, count, title: lessonBySlug(slug)?.title ?? slug }))
  return { due, upcoming, total: items.length, dueLessons }
}
