import { useId, useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Eye, Pencil, Play, Search } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { btn, field } from '../../../components/ui'
import { CodeLines } from '../../../components/CodeLines'
import { encodeCode } from '../../../lib/share'
import { usePlan } from '../../../lib/plans'
import { PlanNote } from '../../../components/PlanNote'
import { COMPANY_SCHEMA } from '../../../engine/sql/seed'
import { interviewCategories, interviewQuestions } from '../../../data/sqlInterview'
import type { InterviewCategory, InterviewQuestion } from '../../../data/sqlInterview'

const LEVEL: Record<InterviewQuestion['level'], string> = {
  Easy: 'bg-keep/15 text-keep',
  Medium: 'bg-mark/25 text-ink',
  Hard: 'bg-drop/12 text-drop',
}

const columnsOf = (table: string) => COMPANY_SCHEMA.find((t) => t.table === table)?.columns ?? []
const playground = (code: string) => `/app/dbms/playground?db=company&code=${encodeCode(code)}`

/** A starter for "try it yourself": the question as a comment, and a query that already runs. */
const starter = (q: InterviewQuestion) =>
  `-- ${q.ask}\n-- Tables: ${q.tables.map((t) => `${t}(${columnsOf(t).join(', ')})`).join('; ')}\n\nSELECT *\nFROM ${q.tables[0]};`

export default function SqlInterview() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState<InterviewCategory | 'All'>('All')
  const [open, setOpen] = useState<string | null>(null)
  const { plan, limits } = usePlan()

  const words = search.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = interviewQuestions.filter((q) => {
    if (category !== 'All' && q.category !== category) return false
    const hay = `${q.title} ${q.ask} ${q.category} ${q.level} ${q.tables.join(' ')} ${q.sql}`.toLowerCase()
    return words.every((w) => hay.includes(w))
  })

  return (
    <>
      <PageHeader
        title="SQL interview questions"
        description="The questions interviewers ask most. Try each one yourself, then run the solution in the playground and step through how it works."
      />
      <div className="px-5 py-6 sm:px-8">
        <div className="flex flex-col gap-3">
          <label className="relative block max-w-xl">
            <span className="sr-only">Search questions</span>
            <Search className="pointer-events-none absolute left-3.5 z-10 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search: salary, duplicates, LAG, streak…"
              className={`${field} pl-10`}
            />
          </label>
          <div role="radiogroup" aria-label="Filter by topic" className="flex flex-wrap gap-2">
            {(['All', ...interviewCategories] as const).map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={category === c}
                onClick={() => setCategory(c)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  category === c ? 'border-ink bg-ink text-on-ink' : 'border-line bg-surface text-ink-2 hover:text-ink'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="text-sm text-ink-3" aria-live="polite">
            {shown.length} of {interviewQuestions.length} questions. All run on the Company sample database.
          </p>
        </div>

        <ul className="mt-4 flex flex-col gap-3">
          {shown.slice(0, limits.interview).map((q) => (
            <QuestionCard key={q.id} q={q} open={open === q.id} onToggle={() => setOpen(open === q.id ? null : q.id)} />
          ))}
        </ul>
        {shown.length > limits.interview && (
          <div className="mt-4">
            <PlanNote plan={plan}>{`${shown.length - limits.interview} more questions are on a higher plan.`}</PlanNote>
          </div>
        )}
        {!shown.length && <p className="mt-8 text-center text-ink-3">No question matches. Try another word or topic.</p>}
      </div>
    </>
  )
}

function QuestionCard({ q, open, onToggle }: { q: InterviewQuestion; open: boolean; onToggle: () => void }) {
  const [solution, setSolution] = useState(false)
  const body = useId()
  return (
    <li className="rounded-2xl border border-line bg-surface">
      <h2>
        <button type="button" aria-expanded={open} aria-controls={body} onClick={onToggle} className="flex w-full items-center gap-3 px-5 py-4 text-left">
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] font-semibold">{q.title}</span>
            <span className="mt-0.5 block text-sm text-ink-3">{q.category}</span>
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${LEVEL[q.level]}`}>{q.level}</span>
          <ChevronDown className={`size-5 shrink-0 text-ink-3 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
        </button>
      </h2>
      {open && (
        <div id={body} className="flex flex-col gap-4 border-t border-line px-5 pb-5 pt-4">
          <p className="text-[16px] leading-relaxed">{q.ask}</p>

          <div>
            <h3 className="mb-2 text-sm font-semibold text-ink-2">Tables</h3>
            <ul className="flex flex-wrap gap-2">
              {q.tables.map((t) => (
                <li key={t} className="rounded-lg border border-line bg-paper-2 px-3 py-1.5 font-mono text-[12.5px]">
                  <span className="font-semibold">{t}</span>
                  <span className="text-ink-3">({columnsOf(t).join(', ')})</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link to={playground(starter(q))} className={btn.outline}>
              <Pencil className="size-4" aria-hidden="true" />
              Try it yourself
            </Link>
            <button type="button" className={btn.outline} aria-expanded={solution} onClick={() => setSolution((v) => !v)}>
              <Eye className="size-4" aria-hidden="true" />
              {solution ? 'Hide solution' : 'Show solution'}
            </button>
          </div>

          {solution && (
            <div className="flex flex-col gap-3">
              <div className="overflow-hidden rounded-xl border border-line">
                <CodeLines code={q.sql} lang="sql" />
              </div>
              <p className="leading-relaxed text-ink-2">{q.why}</p>
              <p className="border-l-2 border-mark pl-3 text-[15px] leading-snug">
                <span className="font-semibold">Step through it: </span>
                {q.watch}
              </p>
              <Link to={playground(q.sql)} className={`${btn.primary} self-start`}>
                <Play className="size-4" aria-hidden="true" />
                Run and step through
              </Link>
            </div>
          )}
        </div>
      )}
    </li>
  )
}
