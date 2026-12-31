import { beforeEach, describe, expect, it, vi } from 'vitest'
import { lessonContent } from '../src/data/lessonContent'
import { decodeCode, encodeCode } from '../src/lib/share'
import { addDays, getQueue, recordLessonAnswer, recordReview, summarizeRevision } from '../src/progress/revision'
import { getStreak } from '../src/progress/store'

beforeEach(() => {
  const data = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => data.get(k) ?? null,
    setItem: (k: string, v: string) => void data.set(k, v),
    removeItem: (k: string) => void data.delete(k),
  })
  vi.stubGlobal('window', new EventTarget())
})

describe('revision queue', () => {
  const [slug, content] = Object.entries(lessonContent).find(([, c]) => c.quiz?.length)!
  const question = content.quiz![0]
  const id = `${slug}#0`
  const miss = () => recordLessonAnswer('u', slug, 0, question, false)

  it('ignores a right answer in a lesson', () => {
    recordLessonAnswer('u', slug, 0, question, true)
    expect(getQueue('u')).toEqual([])
  })
  it('brings a missed question back tomorrow, not today', () => {
    miss()
    expect(summarizeRevision('u').due).toHaveLength(0)
    expect(summarizeRevision('u', addDays(1)).due).toHaveLength(1)
  })
  it('waits 1, 3 and 7 days, then retires the question', () => {
    miss()
    expect(recordReview('u', id, true).days).toBe(3)
    expect(recordReview('u', id, true).days).toBe(7)
    expect(recordReview('u', id, true).retired).toBe(true)
    expect(getQueue('u')).toEqual([])
  })
  it('starts over after another miss', () => {
    miss()
    recordReview('u', id, true)
    expect(recordReview('u', id, false).days).toBe(1)
    expect(getQueue('u')[0]).toMatchObject({ stage: 0, misses: 2 })
  })
  it('keeps each user separate', () => {
    miss()
    expect(getQueue('someone-else')).toEqual([])
  })
  it('counts days across the end of a month', () => expect(addDays(1, new Date(2027, 0, 31))).toBe('2027-02-01'))
})

describe('streak', () => {
  it('survives a day that is not over yet', () => {
    expect(getStreak(['2026-12-30', '2026-12-31'], '2027-01-01')).toMatchObject({ current: 2, activeToday: false })
  })
  it('ends after a missed day, but keeps the best run', () => {
    expect(getStreak(['2026-12-27', '2026-12-28', '2026-12-29'], '2027-01-01')).toMatchObject({ current: 0, best: 3 })
  })
  it('is zero with no activity', () => expect(getStreak([], '2027-01-01')).toMatchObject({ current: 0, best: 0 }))
})

describe('share links', () => {
  it.each(['print("hi")', 'name = "அவினாஷ்"  # ₹ 🙂', 'a+b/c==d', ''])('bring back the same code: %s', (code) => {
    const link = encodeCode(code)
    expect(link).toMatch(/^[\w-]*$/)
    expect(decodeCode(link)).toBe(code === '' ? null : code)
  })
  it('refuse damaged or huge links', () => {
    expect(decodeCode('%%%')).toBeNull()
    expect(decodeCode('a'.repeat(20001))).toBeNull()
  })
})
