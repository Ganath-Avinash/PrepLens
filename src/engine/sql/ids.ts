import type { SqlCell } from '../../types/trace'

/**
 * Row ids let the table animate between stages: a row with the same id in two stages is the same
 * row, so it slides instead of disappearing and reappearing.
 *
 *   r3        row 3 of the first table (its SQLite rowid)
 *   r3:7      that row joined with row 7 of the next table
 *   g…        a GROUP BY group, keyed by its group values
 *   agg       the single row an aggregate without GROUP BY folds everything into
 *   v…        a row known only by its values (subqueries, UNION, DISTINCT)
 */

/** Ids from the values themselves. Identical rows get #1, #2, … so every id is unique. */
export function valueIds(rows: SqlCell[][]): string[] {
  return unique(rows.map((r) => `v${JSON.stringify(r)}`))
}

/** Makes a list of ids unique by numbering repeats. */
export function unique(ids: string[]): string[] {
  const seen = new Map<string, number>()
  return ids.map((id) => {
    const n = seen.get(id) ?? 0
    seen.set(id, n + 1)
    return n ? `${id}#${n}` : id
  })
}

/** The row a joined row came from: r3:7 came from r3. Null for anything else. */
export function parentId(id: string): string | null {
  if (!id.startsWith('r')) return null
  const at = id.lastIndexOf(':')
  return at > 0 ? id.slice(0, at) : null
}
