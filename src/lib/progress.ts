/*
  Lesson progress, kept per user in localStorage.
  Placeholder until lessons have real checks; markComplete is called by LessonView.
*/
import { recordLessonDone } from '../progress/store'

const key = (userId: string) => `ypb-progress-${userId}`

export function getCompleted(userId: string): string[] {
  try {
    return JSON.parse(localStorage.getItem(key(userId)) ?? '[]') as string[]
  } catch {
    return []
  }
}

export function setCompleted(userId: string, slug: string, done: boolean) {
  const current = new Set(getCompleted(userId))
  if (done) current.add(slug)
  else current.delete(slug)
  localStorage.setItem(key(userId), JSON.stringify([...current]))
  if (done) recordLessonDone(userId, slug)
}
