import { useState } from 'react'
import { sqlDemoQuery, studentsColumns, studentsRows } from '../data/demo'
import type { SqlDemoStage } from '../data/demo'

const EXPLAIN: Record<SqlDemoStage, string> = {
  FROM: 'SQL starts with the table, not with SELECT. All 6 students are on the table.',
  WHERE: 'Each row is checked against score >= 80. Three rows fail and are dropped.',
  SELECT: 'Only now are columns picked. score was needed for WHERE but is not returned.',
  'ORDER BY': 'Last, the surviving rows are sorted by name.',
}

/**
 * Logical execution order of one query, as clickable stages.
 * Shows dropped rows struck through instead of silently vanishing,
 * which is the bit students usually cannot see.
 */
export function SqlStagesDemo() {
  const [stageIdx, setStageIdx] = useState(1)
  const stage = sqlDemoQuery[stageIdx].stage

  const passes = (row: (typeof studentsRows)[number]) => row[2] >= 80
  const filtered = stageIdx >= 1
  const projected = stageIdx >= 2
  const sorted = stageIdx >= 3

  let rows = studentsRows.map((r, idx) => ({ r, idx, kept: !filtered || passes(r) }))
  if (projected) rows = rows.filter((x) => x.kept)
  if (sorted) rows = [...rows].sort((a, b) => a.r[0].localeCompare(b.r[0]))

  const cols = projected ? studentsColumns.slice(0, 2) : studentsColumns

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="grid md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/* Query, one clause per row, in the order SQL actually runs them */}
        <div className="bg-code-bg p-3 font-mono text-[13px]">
          <p className="px-2 pb-2 pt-1 font-sans text-[13px] text-code-dim">Runs in this order</p>
          <ol className="flex flex-col gap-1" role="tablist" aria-label="Query stages">
            {sqlDemoQuery.map((q, idx) => {
              const active = idx === stageIdx
              const done = idx < stageIdx
              return (
                <li key={q.stage}>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setStageIdx(idx)}
                    className={`flex w-full items-center gap-3 rounded-md px-2 py-2 text-left transition-colors ${
                      active ? 'bg-mark text-mark-ink' : done ? 'text-code-ink hover:bg-white/5' : 'text-code-dim hover:bg-white/5'
                    }`}
                  >
                    <span className={`w-4 text-right tabular-nums ${active ? 'text-mark-ink/60' : 'text-code-dim'}`}>
                      {idx + 1}
                    </span>
                    <span className="whitespace-pre">{q.text}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </div>

        {/* Intermediate table after the selected stage */}
        <div className="flex flex-col gap-3 p-5" role="tabpanel">
          <table className="w-full border-collapse text-[14px]">
            <thead>
              <tr className="border-b border-line text-left text-ink-3">
                {cols.map((c) => (
                  <th key={c} className="py-1.5 pr-3 font-mono text-[12px] font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map(({ r, idx, kept }) => (
                <tr
                  key={idx}
                  className={`border-b border-line/70 transition-colors duration-300 ${
                    kept ? 'text-ink' : 'text-drop line-through decoration-drop/70'
                  } ${stage === 'WHERE' && kept ? 'bg-keep/8' : ''}`}
                >
                  {cols.map((_, ci) => (
                    <td key={ci} className="py-1.5 pr-3 tabular-nums">
                      {r[ci]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[15px] leading-snug text-ink-2" aria-live="polite">
            {EXPLAIN[stage]}
          </p>
        </div>
      </div>
    </div>
  )
}
