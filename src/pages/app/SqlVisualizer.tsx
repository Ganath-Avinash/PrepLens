import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Play, Table2 } from 'lucide-react'
import { PageHeader, PreviewNote } from './AppShell'
import { Panel } from './PythonVisualizer'
import { btn } from '../../components/ui'
import { SqlStagesDemo } from '../../components/SqlStagesDemo'
import { lessonBySlug, lessons } from '../../data/lessons'
import type { SqlStageName } from '../../types/trace'

/** Sample database the SQL lessons use. The sql.js engine will load the same schema. */
const SCHEMA = [
  { table: 'students', columns: ['id', 'name', 'city', 'score'] },
  { table: 'courses', columns: ['id', 'title', 'credits'] },
  { table: 'enrollments', columns: ['student_id', 'course_id', 'grade'] },
]

const STAGES: SqlStageName[] = ['FROM', 'JOIN', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT']
const examples = lessons.filter((l) => l.track === 'sql')

/*
  Placeholder layout for the SQL visualizer.
  Wiring plan: run the query with sql.js, split it into stage sub-queries
  (see SqlRun / SqlStage in types/trace.ts), and render one table per stage.
*/
export default function SqlVisualizer() {
  const [params] = useSearchParams()
  const fromLesson = lessonBySlug(params.get('lesson') ?? undefined)
  const [query, setQuery] = useState(fromLesson?.starter ?? examples[0].starter)
  const [showExample, setShowExample] = useState(false)
  const [status, setStatus] = useState('')

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="SQL visualizer"
        description="Write a query against the sample school database and see the table after every clause."
        actions={
          <>
            <label className="sr-only" htmlFor="sql-example">Load an example</label>
            <select
              id="sql-example"
              className="rounded-lg border border-line bg-surface px-3 py-2 text-[15px] text-ink"
              defaultValue=""
              onChange={(e) => {
                const ex = lessonBySlug(e.target.value)
                if (ex) setQuery(ex.starter)
              }}
            >
              <option value="" disabled>Load an example</option>
              {examples.map((ex) => (
                <option key={ex.slug} value={ex.slug}>{ex.title}</option>
              ))}
            </select>
            <button
              type="button"
              className={btn.primary}
              onClick={() => setStatus('The SQL engine is not connected yet. Open the example below to see how stages will look.')}
            >
              <Play className="size-4" aria-hidden="true" />
              Run query
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-4 px-5 py-5 sm:px-8">
        <PreviewNote>Preview: the editor and stage view are in place; the sql.js engine is being wired up.</PreviewNote>
        {status && <p role="status" className="text-sm text-ink-2">{status}</p>}
      </div>

      <div className="grid gap-4 px-5 pb-5 sm:px-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
        {/* Schema browser */}
        <aside aria-label="Database tables" className="rounded-2xl border border-line bg-surface p-4">
          <h2 className="mb-3 text-sm font-semibold">Tables</h2>
          <ul className="flex flex-col gap-4">
            {SCHEMA.map((t) => (
              <li key={t.table}>
                <p className="flex items-center gap-2 font-mono text-[13px] font-semibold">
                  <Table2 className="size-4 text-trace" aria-hidden="true" />
                  {t.table}
                </p>
                <ul className="mt-1 border-l border-line pl-3 font-mono text-[12px] text-ink-3">
                  {t.columns.map((c) => (
                    <li key={c} className="py-0.5">{c}</li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <section aria-label="Query" className="overflow-hidden rounded-2xl border border-line">
            <div className="flex items-center justify-between bg-code-bg px-4 py-2 text-[13px] text-code-dim">
              <span className="font-mono">query.sql</span>
              <span>SQLite</span>
            </div>
            <label htmlFor="sql-code" className="sr-only">SQL query</label>
            <textarea
              id="sql-code"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              spellCheck={false}
              rows={6}
              className="block w-full resize-y bg-code-bg px-4 py-3 font-mono text-[13px] leading-[1.7] text-code-ink caret-mark focus:outline-none"
            />
          </section>

          {/* Stage pipeline: only the clauses present in the query will light up */}
          <ol aria-label="Execution stages" className="flex flex-wrap gap-1.5">
            {STAGES.map((s) => {
              const present = new RegExp(`\\b${s.replace(' ', '\\s+')}\\b`, 'i').test(query)
              return (
                <li
                  key={s}
                  className={`rounded-md border px-2.5 py-1 font-mono text-[12px] ${
                    present ? 'border-ink bg-surface text-ink' : 'border-dashed border-line text-ink-3'
                  }`}
                >
                  {s}
                </li>
              )
            })}
          </ol>

          {showExample ? (
            <SqlStagesDemo />
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              <Panel title="Table at this stage" empty="Run a query to see the rows after each clause. Dropped rows stay visible, struck through." />
              <Panel title="Ask the tutor" empty="Ask why a row disappeared or why the count looks wrong." />
            </div>
          )}
          <button type="button" className={`${btn.ghost} self-start`} onClick={() => setShowExample((s) => !s)} aria-expanded={showExample}>
            {showExample ? 'Hide the example' : 'Show a worked example'}
          </button>
        </div>
      </div>
    </div>
  )
}
