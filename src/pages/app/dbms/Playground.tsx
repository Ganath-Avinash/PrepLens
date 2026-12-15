import { useCallback, useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader2, Play, Table2 } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { btn } from '../../../components/ui'
import { CodeEditor } from '../../../components/CodeEditor'
import type { CodeEditorHandle } from '../../../components/CodeEditor'
import { ShareButton } from '../../../components/ShareButton'
import { decodeCode } from '../../../lib/share'
import { AskAI } from '../../../components/AskAI'
import { ReadAloud } from '../../../components/ReadAloud'
import { StageTable } from '../../../components/StageTable'
import { PlayerBar } from '../../../engine/player/PlayerBar'
import { usePlayer } from '../../../engine/player/usePlayer'
import { freshDb, loadSql } from '../../../engine/sql/db'
import { DATASETS } from '../../../engine/sql/seed'
import type { DatasetId } from '../../../engine/sql/seed'
import { runQuery } from '../../../engine/sql/stages'
import { recordRun } from '../../../progress/store'
import { sqlExampleGroups, sqlExamples } from '../../../data/sqlExamples'
import { lessonBySlug } from '../../../data/lessons'
import type { SqlRun } from '../../../types/trace'

const oneLine = (s: string) => s.replace(/\s+/g, ' ').trim()

export default function DbmsPlayground() {
  const [params] = useSearchParams()
  const fromLesson = lessonBySlug(params.get('lesson') ?? undefined)
  const [query, setQuery] = useState(decodeCode(params.get('code')) ?? fromLesson?.starter ?? sqlExamples[0].sql)
  const asked = params.get('db')
  const [dataset, setDataset] = useState<DatasetId>(asked === 'company' || asked === 'school' ? asked : (fromLesson?.db ?? 'school'))
  const datasetRef = useRef(dataset)
  const pickDataset = (d: DatasetId) => {
    datasetRef.current = d
    setDataset(d)
  }
  const [run, setRun] = useState<SqlRun | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const editor = useRef<CodeEditorHandle>(null)
  const stages = run?.stages ?? []
  const player = usePlayer(stages.length)

  const execute = useCallback(
    async (sql: string, count = true, data: DatasetId = datasetRef.current) => {
      const db = await freshDb(DATASETS[data].seed) // every run starts from the original sample data
      try {
        setRun(runQuery(db, sql))
        if (count) recordRun('sql')
        player.reset()
      } finally {
        db.close()
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  )

  // Load the SQL engine, then run whatever is in the editor so the page is never empty.
  const initial = useRef(query)
  useEffect(() => {
    loadSql()
      .then(() => execute(initial.current, false))
      .catch(() => setLoadError('The SQL engine could not load. Check your connection and reload the page.'))
      .finally(() => setLoading(false))
  }, [execute])

  const insertText = (text: string) => editor.current?.insert(text)
  const runRef = useRef(execute)
  runRef.current = execute

  const stage = stages[player.index]

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="SQL playground"
        description="Write a query on a sample database, then step through how it runs, clause by clause."
        actions={
          <>
            <label className="sr-only" htmlFor="sql-example">Load an example</label>
            <select
              id="sql-example"
              className="rounded-lg border border-line bg-surface px-3 py-2 text-[15px] text-ink"
              defaultValue=""
              onChange={(e) => {
                const ex = sqlExamples.find((x) => x.id === e.target.value)
                if (ex) {
                  const data = ex.db ?? 'school'
                  pickDataset(data)
                  setQuery(ex.sql)
                  execute(ex.sql, true, data)
                }
              }}
            >
              <option value="" disabled>Load an example</option>
              {sqlExampleGroups.map((g) => (
                <optgroup key={g} label={g}>
                  {sqlExamples
                    .filter((ex) => ex.group === g)
                    .map((ex) => (
                      <option key={ex.id} value={ex.id}>{ex.label}</option>
                    ))}
                </optgroup>
              ))}
            </select>
            <ShareButton path={`/app/dbms/playground?db=${dataset}`} code={query} />
            <button type="button" className={btn.primary} onClick={() => execute(query)} disabled={loading}>
              {loading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              Run query
            </button>
          </>
        }
      />

      <div className="grid gap-4 px-5 py-5 sm:px-8 lg:grid-cols-[14rem_minmax(0,1fr)]">
        {/* Tables: click a name to put it in the query */}
        <aside aria-label="Database tables" className="order-last rounded-2xl border border-line bg-surface p-4 lg:order-none lg:self-start">
          <h2 className="mb-2 text-sm font-semibold">Tables</h2>
          <div role="radiogroup" aria-label="Sample database" className="mb-3 inline-flex rounded-lg border border-line bg-paper-2 p-0.5 text-[13px]">
            {(Object.keys(DATASETS) as DatasetId[]).map((id) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={dataset === id}
                onClick={() => {
                  pickDataset(id)
                  execute(query, false, id)
                }}
                className={`rounded-md px-2.5 py-1 font-medium ${dataset === id ? 'bg-surface text-ink shadow-sm' : 'text-ink-3 hover:text-ink'}`}
              >
                {DATASETS[id].label}
              </button>
            ))}
          </div>
          <ul className="flex flex-col gap-4">
            {DATASETS[dataset].schema.map((t) => (
              <li key={t.table}>
                <button type="button" onClick={() => insertText(t.table)} className="flex items-center gap-2 font-mono text-[13px] font-semibold hover:text-trace" title={`Insert ${t.table}`}>
                  <Table2 className="size-4 text-trace" aria-hidden="true" />
                  {t.table}
                </button>
                <ul className="mt-1 border-l border-line pl-3 font-mono text-[12px] text-ink-3">
                  {t.columns.map((c) => (
                    <li key={c}>
                      <button type="button" onClick={() => insertText(c)} className="py-0.5 hover:text-ink" title={`Insert ${c}`}>
                        {c}
                      </button>
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs leading-relaxed text-ink-3">Every run starts from this original data, so an INSERT or DELETE never carries over.</p>
        </aside>

        <div className="flex min-w-0 flex-col gap-4">
          <section aria-label="Query" className="overflow-hidden rounded-2xl border border-line">
            <div className="flex items-center justify-between bg-code-bg px-4 py-2 text-[13px] text-code-dim">
              <span className="font-mono">query.sql</span>
              <span>SQLite</span>
            </div>
            <CodeEditor ref={editor} value={query} onChange={setQuery} language="sql" onRun={() => runRef.current(query)} lines={6} label="SQL query" />
            <p className="border-t border-white/10 bg-code-bg px-4 py-1.5 text-xs text-code-dim">Ctrl + Enter to run</p>
          </section>

          {loadError && <ErrorBox>{loadError}</ErrorBox>}
          {run?.error && <ErrorBox>{run.error}</ErrorBox>}
          {loading && !loadError && (
            <p className="flex items-center gap-2 text-sm text-ink-3" role="status">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Loading the SQL engine…
            </p>
          )}

          {stage && (
            <section aria-label="Step through the query" className="flex flex-col gap-3">
              <div className="grid gap-3 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
                {/* The stages, in the order SQL runs them */}
                <div className="rounded-2xl bg-code-bg p-3 font-mono text-[13px] md:self-start">
                  <p className="px-2 pb-2 pt-1 font-sans text-[13px] text-code-dim">Runs in this order</p>
                  <ol className="flex flex-col gap-1">
                    {stages.map((s, i) => {
                      const active = i === player.index
                      return (
                        <li key={i}>
                          <button
                            type="button"
                            onClick={() => player.goTo(i)}
                            aria-current={active ? 'step' : undefined}
                            className={`flex w-full items-start gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                              active ? 'bg-mark text-mark-ink' : i < player.index ? 'text-code-ink hover:bg-white/5' : 'text-code-dim hover:bg-white/5'
                            }`}
                          >
                            <span className={`w-4 shrink-0 text-right tabular-nums ${active ? 'text-mark-ink/60' : 'text-code-dim'}`}>{i + 1}</span>
                            <span className="min-w-0 break-words">{oneLine(s.clause)}</span>
                          </button>
                        </li>
                      )
                    })}
                  </ol>
                </div>

                {/* The table after the chosen stage */}
                <div className="flex min-w-0 flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
                  <p className="text-sm font-semibold">
                    <span className="font-mono">{stage.name}</span>
                    <span className="ml-2 font-normal text-ink-3">
                      {stage.dropped?.length ? `${stage.dropped.length} dropped` : `${(stage.input && stage.dropped ? stage.result : stage.result).rows.length} rows`}
                    </span>
                  </p>
                  <StageTable stage={stage} />
                  <p className="text-[15px] leading-snug text-ink" aria-live="polite">{stage.explanation}</p>
                </div>
              </div>
              <PlayerBar player={player} unit="Stage" />
              <ReadAloud text={`${stage.name}. ${stage.explanation}`} />
              <AskAI kind="sql" code={run?.query ?? query} context={`${stage.name} ${stage.clause}. ${stage.explanation}`} stepKey={player.index} />
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

function ErrorBox({ children }: { children: string }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-drop/40 bg-drop/8 px-3.5 py-3 text-sm text-ink">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-drop" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
