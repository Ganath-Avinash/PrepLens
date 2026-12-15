import { useEffect, useMemo, useState } from 'react'
import type { CSSProperties } from 'react'
import type { SqlCell, SqlStage } from '../types/trace'
import { parentId, valueIds } from '../engine/sql/ids'

/**
 * One table for one stage, animated from whatever stage was shown before it.
 *
 * Every row has an id (see engine/sql/ids.ts), so when the stage changes:
 * - a row in both stages slides to its new place (ORDER BY, rows closing a gap),
 * - a row that is gone fades and collapses, and its neighbours slide up,
 * - rows folded into a group slide into the group's row (GROUP BY, DISTINCT, COUNT),
 * - joined rows grow out of the row they came from (JOIN),
 * - rows a WHERE or HAVING drops stay visible, struck through, until the next stage.
 *
 * Rows are absolutely positioned at index × ROW, so a move is a CSS transition on `top`.
 * The visual table is hidden from screen readers; a plain table carries the same rows for them.
 * prefers-reduced-motion turns every animation off (see index.css).
 */

const ROW = 30 // px: every row is one line of monospace text
const MAX = 200
const OUT_MS = 2000 // fallback only: ghosts normally leave when their animation ends

interface Row {
  id: string
  cells: SqlCell[]
  gone: boolean
  fresh: boolean
  band?: number
}

interface Layout {
  columns: string[]
  template: string
  rows: Row[]
  total: number
  index: Map<string, number>
  groupOf?: Record<string, string>
  marked: Set<number>
}

interface Ghost {
  key: string
  row: Row
  template: string
  top: number
  to: number
  merge: boolean
}

const text = (c: SqlCell) => (c === null ? 'NULL' : String(c))

function layoutOf(stage: SqlStage): Layout {
  const showInput = !!(stage.input && stage.dropped)
  const table = showInput ? stage.input! : stage.result
  const ids = (showInput ? stage.inputIds : stage.ids) ?? valueIds(table.rows)
  const dropped = new Set(showInput ? stage.dropped : [])
  const added = new Set(showInput ? [] : (stage.added ?? []))
  const rows: Row[] = table.rows.slice(0, MAX).map((cells, i) => ({
    id: ids[i] ?? `i${i}`,
    cells,
    gone: dropped.has(i),
    fresh: added.has(i),
    band: stage.bands?.[i],
  }))
  // Column widths in ch: the font is monospace, so the longest value decides the width.
  const widths = table.columns.map((c, ci) => Math.min(40, Math.max(c.length, 4, ...rows.map((r) => text(r.cells[ci]).length))))
  const template = widths.map((w, i) => (i === widths.length - 1 ? `minmax(calc(${w}ch + 1.5rem), 1fr)` : `calc(${w}ch + 1.5rem)`)).join(' ')
  return {
    columns: table.columns,
    template,
    rows,
    total: table.rows.length,
    index: new Map(rows.map((r, i) => [r.id, i])),
    groupOf: stage.groupOf,
    marked: new Set(stage.marked ?? []),
  }
}

/** Where each row of `now` should start from, and which rows of `prev` must fade out (and to where). */
function diff(prev: Layout, now: Layout, step: number): { ghosts: Ghost[]; from: Map<string, number> } {
  const ghosts: Ghost[] = []
  prev.rows.forEach((row, i) => {
    if (now.index.has(row.id)) return
    // Folded into a group, or a joined row going back to the row it came from.
    const target = now.groupOf?.[row.id] ?? parentId(row.id)
    const at = target != null ? now.index.get(target) : undefined
    ghosts.push({ key: `${step}:${row.id}`, row, template: prev.template, top: i * ROW, to: at != null ? (at - i) * ROW : 0, merge: at != null })
  })

  const from = new Map<string, number>()
  const members = new Map<string, number>() // group id -> first row of prev folded into it
  if (now.groupOf) {
    prev.rows.forEach((r, i) => {
      const g = now.groupOf![r.id]
      if (g && !members.has(g)) members.set(g, i)
    })
  }
  now.rows.forEach((row, i) => {
    if (prev.index.has(row.id)) return
    const parent = parentId(row.id)
    const origin =
      (parent != null ? prev.index.get(parent) : undefined) ?? // a joined row grows out of its source row
      (prev.groupOf?.[row.id] != null ? prev.index.get(prev.groupOf[row.id]) : undefined) ?? // ungrouping
      members.get(row.id) // a group appears where its first member was
    if (origin != null) from.set(row.id, (origin - i) * ROW)
  })
  return { ghosts, from }
}

function useReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setReduced(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return reduced
}

const BAND = ['var(--trace)', 'var(--mark)', 'var(--keep)', 'var(--ink-3)']

export function StageTable({ stage }: { stage: SqlStage }) {
  const reduced = useReducedMotion()
  const now = useMemo(() => layoutOf(stage), [stage])
  const [view, setView] = useState({ layout: now, ghosts: [] as Ghost[], from: new Map<string, number>(), step: 0 })

  // A new stage arrived: work out the motion from the one on screen (render-phase update, no flash).
  if (view.layout !== now) {
    const step = view.step + 1
    const m = reduced ? { ghosts: [], from: new Map<string, number>() } : diff(view.layout, now, step)
    setView({ layout: now, ghosts: m.ghosts, from: m.from, step })
  }

  // Ghosts are only there for their exit animation: they leave when it ends (or after a fallback timeout).
  const clearGhosts = (step: number) => setView((v) => (v.step === step && v.ghosts.length ? { ...v, ghosts: [] } : v))
  useEffect(() => {
    if (!view.ghosts.length) return
    const step = view.step
    const t = setTimeout(() => setView((v) => (v.step === step ? { ...v, ghosts: [] } : v)), OUT_MS)
    return () => clearTimeout(t)
  }, [view.ghosts, view.step])

  const { layout, ghosts, from } = view
  if (!layout.columns.length) return <p className="text-sm text-ink-3">This stage returned no columns.</p>

  const height = Math.max(layout.rows.length, ...ghosts.map((g) => g.top / ROW + 1)) * ROW
  // DOM order stays stable (sorted by id) so a row that moves is never re-inserted, which would cancel its transition.
  const order = [...layout.rows.keys()].sort((a, b) => (layout.rows[a].id < layout.rows[b].id ? -1 : 1))
  const merging = ghosts.some((g) => g.merge)
  const hasBands = layout.rows.some((r) => r.band != null)

  return (
    <div className="max-h-[22rem] overflow-auto rounded-lg border border-line">
      <div aria-hidden="true" className="min-w-max font-mono text-[13px]">
        <div className="st-cols sticky top-0 z-10 grid bg-paper-2" style={{ gridTemplateColumns: layout.template }}>
          {layout.columns.map((c, i) => (
            <span key={i} className={`truncate px-3 py-2 text-left text-[12px] font-medium ${layout.marked.has(i) ? 'text-trace' : 'text-ink-3'}`}>
              {c}
            </span>
          ))}
        </div>
        <div className="st-body relative" style={{ height }}>
          {ghosts.map((g, gi) => (
            <div
              key={g.key}
              onAnimationEnd={gi === ghosts.length - 1 ? () => clearGhosts(view.step) : undefined}
              className={`st-row st-ghost absolute inset-x-0 grid border-t border-line/70 ${g.row.gone ? 'st-gone text-drop' : 'text-ink'} ${g.merge ? 'bg-trace/10' : ''}`}
              style={{ top: g.top, height: ROW, gridTemplateColumns: g.template, '--to': `${g.to}px`, '--sy': g.merge ? 1 : 0.4 } as CSSProperties}
            >
              {g.row.cells.map((cell, ci) => (
                <Cell key={ci} cell={cell} />
              ))}
            </div>
          ))}
          {order.map((i) => {
            const row = layout.rows[i]
            return (
              <div
                key={row.id}
                className={`st-row absolute inset-x-0 grid border-t border-line/70 ${row.gone ? 'st-gone bg-drop/8 text-drop' : row.fresh ? 'st-fresh bg-keep/12 text-ink' : 'text-ink'}`}
                style={
                  {
                    top: i * ROW,
                    height: ROW,
                    gridTemplateColumns: layout.template,
                    '--from': `${from.get(row.id) ?? 0}px`,
                    // While rows slide into a group, the group row waits for them before it appears.
                    '--delay': merging && from.has(row.id) ? '250ms' : '0ms',
                    boxShadow: hasBands && row.band != null ? `inset 4px 0 0 ${BAND[row.band % BAND.length]}` : undefined,
                    backgroundColor: hasBands && row.band != null && !row.gone && !row.fresh ? `color-mix(in oklab, ${BAND[row.band % BAND.length]} ${row.band % 2 ? 7 : 13}%, transparent)` : undefined,
                  } as CSSProperties
                }
              >
                {row.cells.map((cell, ci) => (
                  <Cell key={ci} cell={cell} strong={layout.marked.has(ci)} />
                ))}
              </div>
            )
          })}
        </div>
        {!layout.rows.length && <p className="px-3 py-6 text-center font-sans text-ink-3">No rows at this stage.</p>}
      </div>

      {/* The same rows as a plain table, for screen readers. */}
      <table className="sr-only">
        <thead>
          <tr>
            {layout.columns.map((c, i) => (
              <th key={i} scope="col">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {layout.rows.map((row) => (
            <tr key={row.id}>
              {row.cells.map((cell, ci) => (
                <td key={ci}>
                  {text(cell)}
                  {ci === 0 && row.gone ? ' (dropped)' : ci === 0 && row.fresh ? ' (changed)' : ''}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {layout.total > layout.rows.length && (
        <p className="border-t border-line px-3 py-2 text-xs text-ink-3">Showing the first {layout.rows.length} of {layout.total} rows.</p>
      )}
    </div>
  )
}

function Cell({ cell, strong }: { cell: SqlCell; strong?: boolean }) {
  return (
    <span className={`truncate px-3 tabular-nums leading-[30px] ${strong ? 'font-semibold text-trace' : ''}`} title={text(cell).length > 40 ? text(cell) : undefined}>
      {cell === null ? <span className="italic text-ink-3">NULL</span> : String(cell)}
    </span>
  )
}
