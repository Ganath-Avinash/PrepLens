import { useMemo } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BookOpen, CheckCircle2, Code2, Search } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { Segmented } from '../../../components/Segmented'
import { field } from '../../../components/ui'
import { catalog, DIFFICULTY_LABEL, topicsFor } from '../../../data/catalog'
import type { CatalogItem, CatalogKind, Difficulty } from '../../../data/catalog'
import type { LessonTrack } from '../../../data/lessons'
import { useAuth } from '../../../lib/auth'
import { getCompleted } from '../../../lib/progress'

type TrackFilter = LessonTrack | 'all'
type KindFilter = CatalogKind | 'all'
type LevelFilter = Difficulty | 'all'

const DOT: Record<Difficulty, string> = { easy: 'bg-keep', medium: 'bg-mark', hard: 'bg-drop' }

/** Every lesson and example in one place. Filters live in the URL so a filtered view can be shared or bookmarked. */
export default function Gallery() {
  const { user } = useAuth()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') ?? ''
  const track = (params.get('track') ?? 'all') as TrackFilter
  const kind = (params.get('kind') ?? 'all') as KindFilter
  const level = (params.get('level') ?? 'all') as LevelFilter
  const topic = params.get('topic') ?? 'all'
  const done = new Set(user ? getCompleted(user.id) : [])

  const set = (key: string, value: string) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p)
        if (!value || value === 'all') next.delete(key)
        else next.set(key, value)
        // A topic from one track may not exist in the other.
        if (key === 'track') next.delete('topic')
        return next
      },
      { replace: true },
    )

  const topics = useMemo(() => topicsFor(track), [track])
  const shown = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return catalog.filter((c) => {
      if (track !== 'all' && c.track !== track) return false
      if (kind !== 'all' && c.kind !== kind) return false
      if (level !== 'all' && c.difficulty !== level) return false
      if (topic !== 'all' && c.topic !== topic) return false
      const hay = `${c.title} ${c.summary} ${c.topic} ${c.code}`.toLowerCase()
      return words.every((w) => hay.includes(w))
    })
  }, [q, track, kind, level, topic])

  const filtered = q || track !== 'all' || kind !== 'all' || level !== 'all' || topic !== 'all'

  return (
    <>
      <PageHeader title="Example gallery" description="Every lesson and every playground example in one place. Search, filter, then open one to step through it." />
      <div className="flex flex-col gap-5 px-5 py-6 sm:px-8">
        <div className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 z-10 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <label htmlFor="gallery-q" className="sr-only">Search lessons and examples</label>
            <input
              id="gallery-q"
              type="search"
              value={q}
              onChange={(e) => set('q', e.target.value)}
              placeholder="Search by name, topic or code, for example: join, recursion, GROUP BY"
              className={`${field} pl-10`}
            />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Segmented label="Track" value={track} onChange={(v) => set('track', v)} options={[{ value: 'all', label: 'All tracks' }, { value: 'python', label: 'Python' }, { value: 'sql', label: 'SQL' }]} />
            <Segmented label="Type" value={kind} onChange={(v) => set('kind', v)} options={[{ value: 'all', label: 'All' }, { value: 'lesson', label: 'Lessons' }, { value: 'example', label: 'Examples' }]} />
            <Segmented label="Difficulty" value={level} onChange={(v) => set('level', v)} options={[{ value: 'all', label: 'Any level' }, { value: 'easy', label: 'Easy' }, { value: 'medium', label: 'Medium' }, { value: 'hard', label: 'Hard' }]} />
            <label htmlFor="gallery-topic" className="sr-only">Topic</label>
            <select id="gallery-topic" value={topic} onChange={(e) => set('topic', e.target.value)} className="rounded-lg border border-line bg-surface px-3 py-2 text-sm text-ink">
              <option value="all">All topics</option>
              {topics.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm text-ink-2">
          <p role="status">{shown.length} of {catalog.length} shown</p>
          {filtered && (
            <button type="button" onClick={() => setParams({}, { replace: true })} className="font-medium text-trace hover:underline">
              Clear filters
            </button>
          )}
        </div>

        {shown.length ? (
          <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2 xl:grid-cols-3">
            {shown.map((c) => (
              <li key={c.key} className="min-w-0">
                <Card item={c} done={c.kind === 'lesson' && done.has(c.key.slice(7))} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-ink-3/50 bg-surface px-6 py-12 text-center text-ink-2">
            Nothing matches. Try fewer words or clear a filter.
          </p>
        )}
      </div>
    </>
  )
}

function Card({ item, done }: { item: CatalogItem; done: boolean }) {
  const Icon = item.kind === 'lesson' ? BookOpen : Code2
  return (
    <Link to={item.to} className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-ink-3">
      <div className="flex items-center justify-between gap-3 text-xs text-ink-3">
        <span className="flex items-center gap-1.5">
          <Icon className="size-3.5" aria-hidden="true" />
          {item.kind === 'lesson' ? 'Lesson' : 'Example'} · {item.track === 'python' ? 'Python' : 'SQL'} · {item.topic}
        </span>
        {done ? (
          <span className="flex items-center gap-1 text-keep"><CheckCircle2 className="size-3.5" aria-hidden="true" /> Done</span>
        ) : (
          <span className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${DOT[item.difficulty]}`} aria-hidden="true" />
            {DIFFICULTY_LABEL[item.difficulty]}
          </span>
        )}
      </div>
      <h2 className="mt-2.5 font-semibold">{item.title}</h2>
      {item.kind === 'lesson' ? (
        <p className="mt-1 flex-1 text-[15px] text-ink-2">{item.summary}</p>
      ) : (
        <p className="mt-2 truncate rounded-md bg-code-bg px-2.5 py-1.5 font-mono text-[13px] text-code-ink">{item.summary}</p>
      )}
      <span className="flex-1" aria-hidden="true" />
      <span className="mt-3 text-sm font-medium text-trace">{item.kind === 'lesson' ? 'Open lesson' : `Open in the ${item.track === 'python' ? 'DSA' : 'SQL'} playground`}</span>
    </Link>
  )
}
