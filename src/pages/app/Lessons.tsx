import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { PRO_LESSONS, usePlan } from '../../lib/plans'
import { CheckCircle2 } from 'lucide-react'
import { PageHeader } from './AppShell'
import { lessons } from '../../data/lessons'
import type { LessonTrack } from '../../data/lessons'
import { useAuth } from '../../lib/auth'
import { getCompleted } from '../../lib/progress'

const FILTERS: { value: LessonTrack | 'all'; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'python', label: 'Python' },
  { value: 'sql', label: 'SQL' },
]

const CATEGORY = {
  python: { title: 'DSA: Learn', blurb: 'Animated lessons on data structures and algorithms, in Python. Each one ends with code to step through.' },
  sql: { title: 'DBMS: Learn', blurb: 'Animated lessons on how SQL queries and databases work. Each one ends with a query to step through.' },
} as const

export default function Lessons({ track }: { track?: LessonTrack }) {
  const { user } = useAuth()
  const { limits } = usePlan()
  const [filter, setFilter] = useState<LessonTrack | 'all'>('all')
  const done = new Set(user ? getCompleted(user.id) : [])
  const shown = lessons.filter((l) => (track ?? filter) === 'all' || l.track === (track ?? filter))

  return (
    <>
      <PageHeader
        title={track ? CATEGORY[track].title : 'Lessons'}
        description={track ? CATEGORY[track].blurb : 'Short, hands-on lessons. Each one ends with a program to step through and a question.'}
      />
      <div className="px-5 py-6 sm:px-8">
        {!track && (
        <div role="radiogroup" aria-label="Filter by track" className="inline-flex rounded-lg border border-line bg-surface p-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              role="radio"
              aria-checked={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${
                filter === f.value ? 'bg-ink text-on-ink' : 'text-ink-2 hover:text-ink'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        )}

        <ul className={`${track ? '' : 'mt-6'} grid gap-4 md:grid-cols-2 xl:grid-cols-3`}>
          {shown.map((l) => (
            <li key={l.slug}>
              <Link
                to={`/app/lessons/${l.slug}`}
                className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink-3"
              >
                <div className="flex items-center justify-between text-sm text-ink-3">
                  <span>{l.track === 'python' ? 'Python' : 'SQL'}</span>
                  {done.has(l.slug) ? (
                    <span className="flex items-center gap-1 text-keep">
                      <CheckCircle2 className="size-4" aria-hidden="true" /> Done
                    </span>
                  ) : PRO_LESSONS.includes(l.slug) && !limits.advanced ? (
                    <span className="flex items-center gap-1"><Lock className="size-3.5" aria-hidden="true" /> Pro</span>
                  ) : (
                    <span className="tabular-nums">{l.minutes} min</span>
                  )}
                </div>
                <h2 className="mt-3 text-lg font-semibold">{l.title}</h2>
                <p className="mt-1.5 flex-1 text-ink-2">{l.summary}</p>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  )
}
