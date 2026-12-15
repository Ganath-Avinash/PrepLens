/*
  Saved runs: a learner's own named programs and queries, per user in
  localStorage under `ypb-saved-<id>`. The playgrounds save through
  SaveRunButton; the Saved page lists, reopens, shares and deletes them.
*/
import type { LessonTrack } from '../data/lessons'
import { CHANGE_EVENT, currentUserId } from './store'

export interface SavedRun {
  id: string
  name: string
  track: LessonTrack
  code: string
  savedAt: string // ISO time
}

const MAX_SAVED = 100
const key = (userId: string) => `ypb-saved-${userId}`

export function getSaved(userId: string): SavedRun[] {
  try {
    const raw = JSON.parse(localStorage.getItem(key(userId)) ?? '[]')
    return Array.isArray(raw) ? raw : []
  } catch {
    return []
  }
}

function write(userId: string, runs: SavedRun[]): boolean {
  try {
    localStorage.setItem(key(userId), JSON.stringify(runs.slice(0, MAX_SAVED)))
    window.dispatchEvent(new Event(CHANGE_EVENT))
    return true
  } catch {
    return false
  }
}

/** A sensible default name: the first function or table the code mentions, else its first line. */
export function suggestName(track: LessonTrack, code: string): string {
  const def = code.match(/^\s*def\s+(\w+)/m)?.[1]
  const table = code.match(/\b(?:from|into|update)\s+(\w+)/i)?.[1]
  const first = code.split('\n').find((l) => l.trim() && !/^\s*(#|--)/.test(l))?.trim() ?? ''
  if (track === 'python' && def) return `${def}()`
  if (track === 'sql' && table) return `${first.split(/\s+/)[0].toUpperCase()} on ${table}`
  return first.slice(0, 40) || 'Untitled'
}

/** Saves for the signed-in user. Returns false if nobody is signed in or storage is blocked. */
export function saveRun(track: LessonTrack, name: string, code: string): boolean {
  const userId = currentUserId()
  if (!userId) return false
  const run: SavedRun = { id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`, name: name.trim() || 'Untitled', track, code, savedAt: new Date().toISOString() }
  return write(userId, [run, ...getSaved(userId)])
}

export function renameRun(userId: string, id: string, name: string) {
  write(userId, getSaved(userId).map((r) => (r.id === id ? { ...r, name: name.trim() || r.name } : r)))
}

export function deleteRun(userId: string, id: string) {
  write(userId, getSaved(userId).filter((r) => r.id !== id))
}
