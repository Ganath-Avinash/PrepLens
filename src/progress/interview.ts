/* Roadmap steps the learner ticked by hand, per user in localStorage under `ypb-interview-<id>`. */
import { CHANGE_EVENT } from './store'

const key = (userId: string) => `ypb-interview-${userId}`

export function getTicked(userId: string): string[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key(userId)) ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

export function setTicked(userId: string, stepId: string, on: boolean) {
  const set = new Set(getTicked(userId))
  if (on) set.add(stepId)
  else set.delete(stepId)
  try {
    localStorage.setItem(key(userId), JSON.stringify([...set]))
  } catch {
    /* storage blocked */
  }
  window.dispatchEvent(new Event(CHANGE_EVENT))
}
