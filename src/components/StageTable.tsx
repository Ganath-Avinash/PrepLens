import type { SqlStage } from '../types/trace'

/**
 * One table for one stage. Rows a stage removed stay visible and struck through,
 * rows an INSERT or UPDATE touched are highlighted: the "why did that row go?" view.
 */
export function StageTable({ stage }: { stage: SqlStage }) {
  const showInput = !!(stage.input && stage.dropped)
  const table = showInput ? stage.input! : stage.result
  const dropped = new Set(showInput ? stage.dropped : [])
  const added = new Set(showInput ? [] : (stage.added ?? []))
  const shown = table.rows.slice(0, 200)

  if (!table.columns.length) return <p className="text-sm text-ink-3">This stage returned no columns.</p>

  return (
    <div className="max-h-[22rem] overflow-auto rounded-lg border border-line">
      <table className="w-full border-collapse text-[13px]">
        <thead className="sticky top-0 bg-paper-2">
          <tr>
            {table.columns.map((c, i) => (
              <th key={i} scope="col" className="whitespace-nowrap px-3 py-2 text-left font-mono text-[12px] font-medium text-ink-3">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="font-mono">
          {shown.map((row, ri) => {
            const gone = dropped.has(ri)
            const fresh = added.has(ri)
            return (
              <tr
                key={ri}
                className={`border-t border-line/70 ${gone ? 'bg-drop/8 text-drop line-through decoration-drop/60' : fresh ? 'bg-keep/12 text-ink' : 'text-ink'}`}
              >
                {row.map((cell, ci) => (
                  <td key={ci} className="whitespace-nowrap px-3 py-1.5 tabular-nums">
                    {cell === null ? <span className="italic text-ink-3">NULL</span> : String(cell)}
                  </td>
                ))}
              </tr>
            )
          })}
          {!shown.length && (
            <tr>
              <td colSpan={table.columns.length} className="px-3 py-6 text-center font-sans text-ink-3">
                No rows at this stage.
              </td>
            </tr>
          )}
        </tbody>
      </table>
      {table.rows.length > shown.length && (
        <p className="border-t border-line px-3 py-2 text-xs text-ink-3">Showing the first {shown.length} of {table.rows.length} rows.</p>
      )}
    </div>
  )
}
