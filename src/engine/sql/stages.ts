/*
  The SQL stage engine.

  Takes one statement and returns the table after each clause, in the order
  SQLite really runs them (FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT,
  ORDER BY, LIMIT). Each stage is a small query built from the user's own
  clauses, so the numbers shown are real, not simulated.

  Supported: one SELECT with JOIN / WHERE / GROUP BY / HAVING / ORDER BY /
  LIMIT, plus INSERT / UPDATE / DELETE. Subqueries run first as their own
  stage, UNION / INTERSECT / EXCEPT show each side and then the combination,
  WITH shows each named block before the main query, WITH RECURSIVE shows every
  round of the recursion, and window functions (OVER) get their own stage that
  colours each partition. Anything else falls back to the final result with a note.
*/
import type { Database } from 'sql.js'
import type { SqlCell, SqlRun, SqlStage, SqlStageName, SqlTable } from '../../types/trace'
import { unique, valueIds } from './ids'

/* ---------------- helpers ---------------- */

export function query(db: Database, sql: string): SqlTable {
  const stmt = db.prepare(sql)
  try {
    const columns = stmt.getColumnNames()
    const rows: SqlCell[][] = []
    while (stmt.step()) rows.push(stmt.get() as SqlCell[])
    return { columns, rows }
  } finally {
    stmt.free()
  }
}

/** Blanks out quoted text and everything inside parentheses, keeping the length. */
function mask(s: string): string {
  let out = ''
  let depth = 0
  let quote: string | null = null
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (quote) {
      out += ' '
      if (ch === quote) quote = null
    } else if (ch === "'" || ch === '"') {
      quote = ch
      out += ' '
    } else if (ch === '(') {
      depth++
      out += ' '
    } else if (ch === ')') {
      depth--
      out += ' '
    } else out += depth > 0 ? ' ' : ch
  }
  return out
}

/** Index of the ')' that closes the '(' at `open`, skipping quoted text. -1 if unbalanced. */
function closeParen(s: string, open: number): number {
  let depth = 0
  let quote: string | null = null
  for (let i = open; i < s.length; i++) {
    const ch = s[i]
    if (quote) {
      if (ch === quote) quote = null
    } else if (ch === "'" || ch === '"') quote = ch
    else if (ch === '(') depth++
    else if (ch === ')' && --depth === 0) return i
  }
  return -1
}

/** Outermost "(SELECT ...)" blocks in a query, with the text just before each one. */
function subqueries(sql: string): { inner: string; before: string }[] {
  const out: { inner: string; before: string }[] = []
  let quote: string | null = null
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]
    if (quote) {
      if (ch === quote) quote = null
      continue
    }
    if (ch === "'" || ch === '"') quote = ch
    else if (ch === '(' && /^\(\s*select\b/i.test(sql.slice(i, i + 40))) {
      const end = closeParen(sql, i)
      if (end < 0) break
      out.push({ inner: sql.slice(i + 1, end).trim(), before: sql.slice(0, i) })
      i = end // nested subqueries run as part of this one
    }
  }
  return out
}

/** Splits "a UNION b EXCEPT c" at its top-level set operators. Null when there are none. */
function setParts(sql: string): { parts: string[]; ops: string[] } | null {
  const m = mask(sql)
  const hits = [...m.matchAll(/\b(union\s+all|union|intersect|except)\b/gi)]
  if (!hits.length) return null
  const parts: string[] = []
  let at = 0
  for (const h of hits) {
    parts.push(sql.slice(at, h.index).trim())
    at = (h.index as number) + h[0].length
  }
  parts.push(sql.slice(at).trim())
  return { parts, ops: hits.map((h) => h[1].toUpperCase().replace(/\s+/g, ' ')) }
}

const KEYS = ['select', 'from', 'where', 'group by', 'having', 'window', 'order by', 'limit'] as const
type Key = (typeof KEYS)[number]

/** Splits a SELECT into its top-level clauses, or returns null if the shape is not supported. */
function clauses(sql: string): Partial<Record<Key, string>> | null {
  const m = mask(sql)
  if (/\b(union|intersect|except|with)\b/i.test(m)) return null
  const found: { key: Key; at: number; len: number }[] = []
  for (const key of KEYS) {
    const hit = new RegExp(`\\b${key.replace(' ', '\\s+')}\\b`, 'i').exec(m)
    if (hit) found.push({ key, at: hit.index, len: hit[0].length })
  }
  found.sort((a, b) => a.at - b.at)
  if (!found.length || found[0].key !== 'select' || found[0].at !== 0) return null
  // Clauses must appear in the standard order.
  if (found.some((f, i) => i > 0 && KEYS.indexOf(f.key) < KEYS.indexOf(found[i - 1].key))) return null
  const out: Partial<Record<Key, string>> = {}
  found.forEach((f, i) => {
    out[f.key] = sql.slice(f.at + f.len, found[i + 1]?.at ?? sql.length).trim()
  })
  return out
}

const JOIN_RE = /\b(?:(?:natural\s+)?(?:left|right|full|inner|cross)(?:\s+outer)?\s+)?join\b/gi

function splitFrom(from: string): { base: string; joins: string[] } {
  const m = mask(from)
  const starts = [...m.matchAll(JOIN_RE)].map((x) => x.index as number)
  if (!starts.length) return { base: from.trim(), joins: [] }
  return {
    base: from.slice(0, starts[0]).trim(),
    joins: starts.map((s, i) => from.slice(s, starts[i + 1] ?? from.length).trim()),
  }
}

interface Ref {
  table: string
  alias: string
  cols: string[]
}

/** Works out which tables are in FROM so columns can be shown as alias.column. Null = fall back to *. */
function tableRefs(db: Database, base: string, joins: string[]): Ref[] | null {
  if (mask(base).includes(',')) return null
  const refs: Ref[] = []
  const texts = [base, ...joins.map((j) => j.replace(/^[\s\S]*?\bjoin\b/i, ''))]
  for (const text of texts) {
    const hit = /^\s*([A-Za-z_]\w*)(?:\s+(?:as\s+)?([A-Za-z_]\w*))?/i.exec(text)
    if (!hit) return null
    const alias = hit[2] && !/^(on|using|left|right|inner|cross|full|natural|join|where)$/i.test(hit[2]) ? hit[2] : hit[1]
    let cols: string[]
    try {
      cols = query(db, `PRAGMA table_info("${hit[1]}")`).rows.map((r) => String(r[1]))
    } catch {
      return null
    }
    if (!cols.length) return null
    refs.push({ table: hit[1].toLowerCase(), alias, cols })
  }
  return refs
}

function projection(refs: Ref[] | null, upTo: number): string {
  if (!refs || refs.length === 1) return '*'
  return refs
    .slice(0, upTo + 1)
    .flatMap((r) => r.cols.map((c) => `"${r.alias}"."${c}" AS "${r.alias}.${c}"`))
    .join(', ')
}

/** Runs a query whose last column is __rk and splits that column off as the row ids. */
function queryIds(db: Database, sql: string): { table: SqlTable; ids: string[] } {
  const t = query(db, sql)
  const at = t.columns.length - 1
  return {
    table: { columns: t.columns.slice(0, at), rows: t.rows.map((r) => r.slice(0, at)) },
    ids: unique(t.rows.map((r) => String(r[at]))),
  }
}

/** Splits "a, f(b, c), d" at its top-level commas. */
function splitTop(s: string): string[] {
  const m = mask(s)
  const out: string[] = []
  let at = 0
  for (let i = 0; i < m.length; i++) {
    if (m[i] === ',') {
      out.push(s.slice(at, i).trim())
      at = i + 1
    }
  }
  out.push(s.slice(at).trim())
  return out.filter(Boolean)
}

const plural = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`

/** Rows of `a` that have no matching row in `b` (compared by value, duplicates counted). */
function unmatched(a: SqlTable, b: SqlTable): number[] {
  const left = new Map<string, number>()
  b.rows.forEach((r) => {
    const k = JSON.stringify(r)
    left.set(k, (left.get(k) ?? 0) + 1)
  })
  const out: number[] = []
  a.rows.forEach((r, i) => {
    const k = JSON.stringify(r)
    const n = left.get(k) ?? 0
    if (n > 0) left.set(k, n - 1)
    else out.push(i)
  })
  return out
}

/** Turns a raw SQLite error into one sentence that says what to fix. */
export function friendlyError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err)
  const table = /no such table: (\S+)/i.exec(msg)
  if (table) return `There is no table called "${table[1]}" in this database. The Tables panel lists the ones you can use.`
  const column = /no such column: (\S+)/i.exec(msg)
  if (column) return `There is no column called "${column[1]}" here. Check the spelling against the Tables panel.`
  if (/syntax error/i.test(msg)) return `SQL could not read this query (${msg.replace(/^.*?: /, '')}). Check commas, quotes and the spelling of keywords.`
  const unique = /UNIQUE constraint failed: (\S+)/i.exec(msg)
  if (unique) return `Rejected: another row already has this ${unique[1].split('.').pop()}. A PRIMARY KEY or UNIQUE column cannot repeat a value.`
  const notNull = /NOT NULL constraint failed: (\S+)/i.exec(msg)
  if (notNull) return `Rejected: ${notNull[1]} is NOT NULL, so it must have a value.`
  const check = /CHECK constraint failed: (.+)/i.exec(msg)
  if (check) return `Rejected: the value breaks the CHECK rule (${check[1]}).`
  if (/FOREIGN KEY constraint failed/i.test(msg)) return 'Rejected: the FOREIGN KEY points at a row that does not exist in the other table.'
  const misuse = /misuse of aggregate(?: function)? (\w+)/i.exec(msg)
  if (misuse) return `${misuse[1]}() cannot go in WHERE, because WHERE looks at one row at a time. Compute it in a subquery, or filter groups with HAVING.`
  if (/ambiguous column/i.test(msg)) return `${msg}. Put the table name or alias in front of the column, like s.id.`
  return msg
}

/* ---------------- function notes ---------------- */

/** One short sentence per SQL feature, added to the stage that uses it. */
const NOTES: [RegExp, string][] = [
  [/\bcase\b/i, 'CASE checks each WHEN in order and uses the THEN of the first one that is true, or the ELSE if none is.'],
  [/\bcoalesce\s*\(/i, 'COALESCE(a, b, …) gives the first value that is not NULL.'],
  [/\bifnull\s*\(/i, 'IFNULL(a, b) gives b when a is NULL.'],
  [/\bnullif\s*\(/i, 'NULLIF(a, b) gives NULL when a equals b, otherwise a. It is the usual guard against dividing by zero.'],
  [/\biif\s*\(/i, 'IIF(test, a, b) is a short CASE: a when the test is true, b otherwise.'],
  [/\blike\b/i, 'In LIKE, % matches any run of characters and _ matches exactly one. In SQLite it ignores the case of English letters.'],
  [/\bglob\b/i, 'GLOB is a case-sensitive LIKE that uses * and ? instead of % and _.'],
  [/\bbetween\b/i, 'BETWEEN a AND b includes both ends: it is the same as >= a AND <= b.'],
  [/\bnot\s+in\s*\(\s*(?!select)/i, 'NOT IN (…) keeps values that are none of the listed ones. If the list holds a NULL, nothing passes.'],
  [/\bin\s*\(\s*(?!select)/i, 'IN (…) is a short way to write several = … OR = … tests.'],
  [/\bis\s+(not\s+)?null\b/i, '= NULL is never true, because NULL means unknown. IS NULL and IS NOT NULL are the only way to test for it.'],
  [/\b(upper|lower)\s*\(/i, 'UPPER and LOWER change the case of text.'],
  [/\b(substr|substring)\s*\(/i, 'SUBSTR(text, start, length) cuts out part of the text. Positions start at 1.'],
  [/\b(length|instr)\s*\(/i, 'LENGTH counts characters; INSTR gives the position where one text first appears in another (0 if it does not).'],
  [/\b(trim|ltrim|rtrim|replace)\s*\(/i, 'TRIM removes spaces at the ends; REPLACE swaps every copy of one piece of text for another.'],
  [/\|\||\bconcat(_ws)?\s*\(/i, '|| (or CONCAT) joins pieces of text together.'],
  [/\b(printf|format)\s*\(/i, 'PRINTF formats a value, for example with a fixed number of decimals.'],
  [/\b(date|datetime|time)\s*\(/i, "SQLite keeps dates as text like '2024-03-05'. DATE() reads one and modifiers such as '+7 days' or 'start of month' shift it."],
  [/\bstrftime\s*\(/i, "STRFTIME picks parts of a date: '%Y' is the year, '%m' the month, '%d' the day, '%w' the weekday."],
  [/\bjulianday\s*\(/i, 'JULIANDAY turns a date into a day number, so subtracting two of them gives the days between.'],
  [/\bround\s*\(/i, 'ROUND(x, n) rounds to n decimal places.'],
  [/\b(abs|ceil|ceiling|floor|power|pow|sqrt|mod|exp|ln|log)\s*\(/i, 'Math functions (ABS, CEIL, FLOOR, POWER, SQRT, MOD) work on one value per row.'],
  [/\bcast\s*\(/i, 'CAST(x AS type) converts a value, for example text to a number. Integer division drops the decimals, so CAST one side to REAL first.'],
  [/\bgroup_concat\s*\(|\bstring_agg\s*\(/i, 'GROUP_CONCAT joins the values of a group into one text.'],
]

function withNotes(say: string, text: string): string {
  const t = text.replace(/'[^']*'/g, "''") // ignore words inside quoted text
  const found = NOTES.filter(([re]) => re.test(t)).map(([, n]) => n)
  return found.length ? `${say} ${found.slice(0, 3).join(' ')}` : say
}

/* ---------------- window functions ---------------- */

const WIN_SAY: Record<string, string> = {
  row_number: 'ROW_NUMBER() numbers the rows 1, 2, 3, … in order. Ties still get different numbers.',
  rank: 'RANK() gives tied rows the same number, then skips: 1, 1, 3.',
  dense_rank: 'DENSE_RANK() gives tied rows the same number without gaps: 1, 1, 2.',
  ntile: 'NTILE(n) deals the rows into n buckets as evenly as it can, in order.',
  percent_rank: 'PERCENT_RANK() is (rank − 1) / (rows − 1): 0 for the first row, 1 for the last.',
  cume_dist: 'CUME_DIST() is the share of rows that come at or before this one.',
  lag: 'LAG(x) reads x from the row before this one. The first row has none, so it gets NULL (or the default you give).',
  lead: 'LEAD(x) reads x from the row after this one. The last row gets NULL.',
  first_value: 'FIRST_VALUE(x) copies x from the first row of the frame.',
  last_value:
    'LAST_VALUE(x) copies x from the last row of the frame. With ORDER BY the default frame ends at the current row, so add ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING to see the real last row.',
  nth_value: 'NTH_VALUE(x, n) copies x from the n-th row of the frame.',
}

const AGG_SAY = (fn: string, ordered: boolean, framed: boolean) =>
  framed
    ? `${fn}() OVER a frame works on the rows the frame names around each row, for example a moving average.`
    : ordered
      ? `${fn}() with ORDER BY in the window runs from the start of the partition up to this row: a running ${fn === 'SUM' ? 'total' : fn === 'COUNT' ? 'count' : fn === 'AVG' ? 'average' : fn.toLowerCase()}.`
      : `${fn}() OVER the partition puts the partition's ${fn === 'SUM' ? 'total' : fn === 'COUNT' ? 'count' : fn === 'AVG' ? 'average' : fn.toLowerCase()} on every row, without folding rows the way GROUP BY does.`

interface WinSpec {
  fn: string
  partition: string
  order: string
  frame: string
  name: string
}

/** Blanks out quoted text (keeping the length), but not brackets. */
function blankQuotes(s: string): string {
  return s.replace(/'(?:[^']|'')*'|"[^"]*"/g, (m) => ' '.repeat(m.length))
}

/** True when the SELECT list itself (not a subquery inside it) uses OVER. */
function hasWindow(sel: string): boolean {
  const own = subqueries(sel).reduce((t, x) => t.replace(x.inner, ''), sel)
  return /\bover\b/i.test(blankQuotes(own))
}

/** Reads every "fn(...) OVER (...)" in a SELECT list, also when it sits inside another call like ROUND(...). */
function windowSpecs(sel: string, windowClause?: string): WinSpec[] {
  const named = new Map<string, string>()
  if (windowClause) {
    for (const def of splitTop(windowClause)) {
      const m = /^([A-Za-z_]\w*)\s+as\s*\(([\s\S]*)\)\s*$/i.exec(def.trim())
      if (m) named.set(m[1].toLowerCase(), m[2])
    }
  }
  const out: WinSpec[] = []
  for (const item of splitTop(sel.replace(/^\s*distinct\s+/i, ''))) {
    const plain = blankQuotes(item)
    const alias = /\)?\s+as\s+"?([A-Za-z_]\w*)"?\s*$/i.exec(mask(item).trimEnd())
    for (const over of plain.matchAll(/\bover\b/gi)) {
      const at = over.index as number
      // The call just before OVER: walk back over its brackets to its name.
      const before = plain.slice(0, at).trimEnd()
      let fn = ''
      if (before.endsWith(')')) {
        let depth = 0
        let i = before.length - 1
        for (; i >= 0; i--) {
          if (before[i] === ')') depth++
          else if (before[i] === '(' && --depth === 0) break
        }
        fn = (/([A-Za-z_]\w*)\s*$/.exec(before.slice(0, i))?.[1] ?? '').toLowerCase()
      }
      let body = ''
      const after = item.slice(at + 4)
      const lead = after.length - after.trimStart().length
      if (after.trimStart().startsWith('(')) {
        const open = at + 4 + lead
        const close = closeParen(item, open)
        body = close > 0 ? item.slice(open + 1, close) : ''
      } else {
        body = named.get(after.trim().split(/[\s,)]+/)[0].toLowerCase()) ?? ''
      }
      const bm = mask(body)
      const find = (re: RegExp) => re.exec(bm)?.index ?? -1
      const pAt = find(/\bpartition\s+by\b/i)
      const oAt = find(/\border\s+by\b/i)
      const fAt = find(/\b(rows|range|groups)\b/i)
      const cut = (from: number, kw: RegExp) => {
        if (from < 0) return ''
        const ends = [pAt, oAt, fAt, body.length].filter((x) => x > from)
        return body.slice(from, Math.min(...ends)).replace(kw, '').trim()
      }
      out.push({
        fn,
        partition: cut(pAt, /^partition\s+by\s+/i),
        order: cut(oAt, /^order\s+by\s+/i),
        frame: fAt >= 0 ? body.slice(fAt).trim() : '',
        name: alias ? alias[1] : item.trim(),
      })
    }
  }
  return out
}

/** The WINDOW stage: the SELECT's rows lined up by partition and order, partitions as colour bands. */
function windowStage(db: Database, sel: string, rest: string, idExpr: string | null, windowClause?: string): SqlStage | null {
  const specs = windowSpecs(sel, windowClause)
  if (!specs.length) return null
  const lead = specs[0]
  const parts = lead.partition ? splitTop(lead.partition) : []
  const pk = parts.length ? parts.map((p) => `COALESCE(CAST((${p}) AS TEXT), '∅')`).join(` || '|' || `) : `'all'`
  const orderBy = [...parts, ...(lead.order ? splitTop(lead.order) : [])].join(', ')
  let t: SqlTable
  try {
    t = query(db, `SELECT ${sel}, ${pk} AS __p${idExpr ? `, ${idExpr} AS __rk` : ''} ${rest}${orderBy ? ` ORDER BY ${orderBy}` : ''}`)
  } catch {
    return null
  }
  const extra = idExpr ? 2 : 1
  const n = t.columns.length - extra
  const keys = t.rows.map((r) => String(r[n]))
  const bandOf = new Map<string, number>()
  keys.forEach((k) => bandOf.has(k) || bandOf.set(k, bandOf.size))
  const result: SqlTable = { columns: t.columns.slice(0, n), rows: t.rows.map((r) => r.slice(0, n)) }
  const marked = [...new Set(specs.map((sp) => result.columns.indexOf(sp.name)).filter((i) => i >= 0))]

  const said = new Set<string>()
  const parts2: string[] = []
  for (const sp of specs) {
    const key = `${sp.fn}|${!!sp.order}|${!!sp.frame}`
    if (said.has(key)) continue
    said.add(key)
    const agg = /^(sum|avg|count|min|max|total)$/.test(sp.fn)
    parts2.push(agg ? AGG_SAY(sp.fn.toUpperCase(), !!sp.order, !!sp.frame) : (WIN_SAY[sp.fn] ?? `${sp.fn.toUpperCase()}() is computed for every row from the rows in its window.`))
  }
  const where = lead.partition
    ? `PARTITION BY ${lead.partition} splits the ${plural(result.rows.length, 'row')} into ${plural(bandOf.size, 'partition')} (the colour bands), and the window starts again in each one.`
    : `There is no PARTITION BY, so all ${plural(result.rows.length, 'row')} form one window.`
  const sorted = lead.order ? ` Inside it, rows are taken in ORDER BY ${lead.order}.` : ''
  const frame = lead.frame ? ` The frame "${lead.frame}" limits which rows around each row are used.` : ''
  return {
    name: 'WINDOW',
    clause: `OVER (${[lead.partition && `PARTITION BY ${lead.partition}`, lead.order && `ORDER BY ${lead.order}`, lead.frame].filter(Boolean).join(' ')})`,
    result,
    ids: idExpr ? unique(t.rows.map((r) => String(r[n + 1]))) : undefined,
    bands: keys.map((k) => bandOf.get(k) ?? 0),
    marked,
    explanation: `${where}${sorted}${frame} ${parts2.slice(0, 3).join(' ')} Unlike GROUP BY, no rows are folded.`,
  }
}

/* ---------------- SELECT ---------------- */

/** One stage per outermost subquery, run on its own. Correlated ones cannot run alone and return a note instead. */
function subqueryStages(db: Database, q: string): { stages: SqlStage[]; notes: string[] } {
  const stages: SqlStage[] = []
  const notes: string[] = []
  for (const { inner, before } of subqueries(q)) {
    const tail = before.trimEnd()
    let result: SqlTable
    try {
      result = query(db, inner)
    } catch {
      notes.push('The subquery uses a column of the outer row, so it is correlated: SQL runs it again for every outer row instead of once.')
      continue
    }
    const n = result.rows.length
    const use = /\bexists\s*$/i.test(tail)
      ? `EXISTS only asks whether it returns any row (${n ? 'it does' : 'it does not'}).`
      : /\bin\s*$/i.test(tail)
        ? `The outer query keeps rows whose value is ${/\bnot\s+in\s*$/i.test(tail) ? 'NOT in' : 'in'} this list of ${plural(n, 'value')}.`
        : /(=|<|>|<>|!=)\s*$/.test(tail)
          ? `It gives ${n === 1 && result.columns.length === 1 ? `one value (${result.rows[0][0] ?? 'NULL'})` : plural(n, 'row')}, which the outer query compares against.`
          : /\b(from|join)\s*$/i.test(tail)
            ? 'Its result is used like a table by the outer FROM.'
            : `It gives ${plural(n, 'row')} that the outer query uses.`
    stages.push({ name: 'SUBQUERY', clause: `(${inner})`, result, explanation: `The inner query runs first, on its own. ${use}` })
  }
  return { stages, notes }
}

const SET_SAY: Record<string, string> = {
  UNION: 'UNION stacks both results and removes duplicate rows',
  'UNION ALL': 'UNION ALL stacks both results and keeps duplicates',
  INTERSECT: 'INTERSECT keeps only rows that appear in both results',
  EXCEPT: 'EXCEPT keeps rows of the first result that are not in the second',
}

/** UNION / INTERSECT / EXCEPT: each SELECT on its own, then the running combination. */
function setRun(db: Database, q: string, parts: string[], ops: string[]): SqlRun {
  const stages: SqlStage[] = []
  const first = query(db, parts[0])
  stages.push({ name: 'SELECT', clause: parts[0], result: first, explanation: `The first SELECT runs on its own: ${plural(first.rows.length, 'row')}.` })
  let soFar = parts[0]
  let prev = first.rows.length
  ops.forEach((op, i) => {
    const part = parts[i + 1]
    const own = query(db, part)
    stages.push({ name: 'SELECT', clause: part, result: own, explanation: `The next SELECT runs on its own: ${plural(own.rows.length, 'row')}. It must return the same number of columns.` })
    soFar = i === ops.length - 1 ? q : `${soFar} ${op} ${part}`
    const combined = query(db, soFar)
    stages.push({
      name: op as SqlStageName,
      clause: `${op} ${part.split(/\s+/).slice(0, 4).join(' ')}…`,
      result: combined,
      explanation: `${SET_SAY[op]}: ${prev} and ${own.rows.length} rows became ${plural(combined.rows.length, 'row')}.${i === ops.length - 1 && /\border\s+by\b/i.test(mask(part)) ? ' The final ORDER BY sorts the combined result.' : ''}`,
    })
    prev = combined.rows.length
  })
  return { query: q, stages }
}

function selectRun(db: Database, q: string): SqlRun {
  const sets = setParts(q)
  if (sets) return setRun(db, q, sets.parts, sets.ops)

  const sub = subqueryStages(db, q)
  const run = plainSelectRun(db, q)
  if (sub.notes.length) {
    const target = run.stages.find((st) => st.name === 'WHERE') ?? run.stages.find((st) => st.name === 'SELECT')
    if (target) target.explanation = `${sub.notes[0]} ${target.explanation}`
  }
  return { ...run, stages: [...sub.stages, ...run.stages] }
}

function plainSelectRun(db: Database, q: string): SqlRun {
  const c = clauses(q)
  if (!c) {
    return {
      query: q,
      stages: [
        {
          name: 'SELECT',
          clause: q,
          result: query(db, q),
          explanation: 'This query uses something the step view does not break down yet (such as WITH RECURSIVE), so only the final result is shown.',
        },
      ],
    }
  }

  const stages: SqlStage[] = []
  const add = (name: SqlStageName, clause: string, result: SqlTable, explanation: string, extra: Partial<SqlStage> = {}) =>
    stages.push({ name, clause, result, explanation, ...extra })

  const { select: sel = '', from, where, having, limit } = c
  const group = c['group by']
  const order = c['order by']

  if (!from) {
    add('SELECT', `SELECT ${sel}`, query(db, q), 'There is no FROM, so SQL only calculates the expression.')
    return { query: q, stages }
  }

  const { base, joins } = splitFrom(from)
  const refs = tableRefs(db, base, joins)
  const fromSql = (k: number) => [base, ...joins.slice(0, k)].join(' ')
  const fullFrom = fromSql(joins.length)
  const fullProj = projection(refs, joins.length)

  // Row ids for the animation: the rowid of each table in FROM, joined with ':'.
  const rkFor = (k: number) =>
    refs ? `'r' || ${refs.slice(0, k + 1).map((r) => `COALESCE("${r.alias}".rowid, '-')`).join(` || ':' || `)}` : null
  let rkOk = !!refs
  if (rkOk) {
    try {
      query(db, `SELECT ${rkFor(joins.length)} FROM ${fullFrom} LIMIT 1`)
    } catch {
      rkOk = false // a view or subquery has no rowid
    }
  }
  const rk = (k: number) => (rkOk ? rkFor(k) : null)
  const rkAll = rk(joins.length)

  /** Runs SELECT <cols> <rest>, plus the id expression when there is one. */
  const withIds = (cols: string, idExpr: string | null, rest: string): { table: SqlTable; ids?: string[] } => {
    if (idExpr) {
      try {
        return queryIds(db, `SELECT ${cols}, ${idExpr} AS __rk ${rest}`)
      } catch {
        /* fall back to the plain query below */
      }
    }
    return { table: query(db, `SELECT ${cols} ${rest}`) }
  }

  // FROM, then one stage per JOIN
  let prevRows = 0
  const first = withIds(projection(refs, 0), rk(0), `FROM ${base}`)
  const baseName = base.startsWith('(') ? 'the subquery result' : base.split(/\s+/)[0]
  add('FROM', `FROM ${base}`, first.table, `Start with every row of ${baseName}: ${plural(first.table.rows.length, 'row')}.`, { ids: first.ids })
  prevRows = first.table.rows.length
  let prevIds = first.ids
  joins.forEach((j, i) => {
    const { table: t, ids } = withIds(projection(refs, i + 1), rk(i + 1), `FROM ${fromSql(i + 1)}`)
    const n = t.rows.length
    const note =
      n > prevRows
        ? 'Some rows matched more than once, so the table grew.'
        : n < prevRows
          ? 'Rows with no match were dropped.'
          : 'Every row kept exactly one match.'
    const cross = /^cross\s+join\b/i.test(j) || !/\b(on|using)\b/i.test(mask(j))
    const self = refs && refs.slice(0, i + 1).some((r) => r.table === refs[i + 1].table)
    const extra = [
      cross ? `A CROSS JOIN pairs every row with every row of the other table: ${prevRows} × ${n && prevRows ? n / prevRows : 0} = ${n}.` : '',
      self ? 'This is a self join: the same table appears twice under two names, so a row can be matched with another row of the same table (an employee with their manager, say).' : '',
    ].filter(Boolean)
    add('JOIN', j, t, `${j.split(/\s+on\s+/i)[0].trim()}: now ${plural(n, 'row')} (was ${prevRows}). ${cross ? '' : note} ${extra.join(' ')}`.replace(/\s{2,}/g, ' ').trim(), { ids })
    prevRows = n
    prevIds = ids
  })
  let source = `FROM ${fullFrom}`

  // WHERE: show the rows going in, flag the ones that fail
  if (where) {
    const { table: t, ids } = withIds(`${fullProj}, CASE WHEN (${where}) THEN 1 ELSE 0 END AS __keep`, rkAll, source)
    const keepAt = t.columns.length - 1
    const input: SqlTable = { columns: t.columns.slice(0, keepAt), rows: t.rows.map((r) => r.slice(0, keepAt)) }
    const dropped = t.rows.flatMap((r, i) => (r[keepAt] ? [] : [i]))
    const result: SqlTable = { columns: input.columns, rows: input.rows.filter((_, i) => !dropped.includes(i)) }
    const keptIds = ids?.filter((_, i) => !dropped.includes(i))
    add('WHERE', `WHERE ${where}`, result, withNotes(`${result.rows.length} of ${plural(input.rows.length, 'row')} passed. ${plural(dropped.length, 'row')} dropped.`, where), {
      input,
      dropped,
      inputIds: ids,
      ids: keptIds,
    })
    prevRows = result.rows.length
    prevIds = keptIds
    source += ` WHERE ${where}`
  }

  // Group ids: 'g' plus the group's values, so the same group keeps its id in every later stage.
  // GROUP BY may name a SELECT alias (GROUP BY year): swap in the expression so the stage queries run on their own.
  const aliases = new Map<string, string>()
  for (const item of splitTop(sel.replace(/^\s*distinct\s+/i, ''))) {
    const m = /^([\s\S]+?)\s+as\s+"?([A-Za-z_]\w*)"?\s*$/i.exec(item)
    if (m && !/\bover\b/i.test(blankQuotes(m[1]))) aliases.set(m[2].toLowerCase(), m[1].trim())
  }
  const realCols = new Set((refs ?? []).flatMap((r) => r.cols.map((x) => x.toLowerCase())))
  /** HAVING may use a SELECT alias too (HAVING n > 2). */
  const unalias = (text: string) =>
    text.replace(/'(?:[^']|'')*'|\b[A-Za-z_]\w*\b(?!\s*\()/g, (w) => {
      const e = !w.startsWith("'") && !realCols.has(w.toLowerCase()) ? aliases.get(w.toLowerCase()) : undefined
      return e ? `(${e})` : w
    })
  const groupParts = group ? splitTop(group) : []
  const groupExprs = groupParts.map((g) => (!realCols.has(g.toLowerCase()) && aliases.get(g.toLowerCase())) || g)
  const groupSel = groupParts.map((g, i) => (groupExprs[i] !== g ? `${groupExprs[i]} AS "${g}"` : g)).join(', ')
  const gk =
    group && !groupParts.some((g) => /^\d+$/.test(g.trim()))
      ? `'g' || ${groupExprs.map((g) => `COALESCE(CAST((${g}) AS TEXT), '∅')`).join(` || '|' || `)}`
      : null
  let groupOf: Record<string, string> | undefined

  // GROUP BY and HAVING
  if (group) {
    const { table: t, ids } = withIds(`${groupSel}, COUNT(*) AS rows_in_group`, gk, `${source} GROUP BY ${group}`)
    if (gk && rkAll) {
      try {
        groupOf = Object.fromEntries(query(db, `SELECT ${rkAll}, ${gk} ${source}`).rows.map((r) => [String(r[0]), String(r[1])]))
      } catch {
        groupOf = undefined
      }
    }
    add('GROUP BY', `GROUP BY ${group}`, t, `${plural(prevRows, 'row')} folded into ${plural(t.rows.length, 'group')} by ${group}. rows_in_group counts the rows in each group.`, {
      ids,
      groupOf,
    })
    prevRows = t.rows.length
    prevIds = ids
    if (having) {
      const { table: h, ids: hIds } = withIds(`${groupSel}, COUNT(*) AS rows_in_group, CASE WHEN (${unalias(having)}) THEN 1 ELSE 0 END AS __keep`, gk, `${source} GROUP BY ${group}`)
      const keepAt = h.columns.length - 1
      const input: SqlTable = { columns: h.columns.slice(0, keepAt), rows: h.rows.map((r) => r.slice(0, keepAt)) }
      const dropped = h.rows.flatMap((r, i) => (r[keepAt] ? [] : [i]))
      const result: SqlTable = { columns: input.columns, rows: input.rows.filter((_, i) => !dropped.includes(i)) }
      add('HAVING', `HAVING ${having}`, result, `${result.rows.length} of ${plural(input.rows.length, 'group')} passed. HAVING filters groups, WHERE filters rows.`, {
        input,
        dropped,
        inputIds: hIds,
        ids: hIds?.filter((_, i) => !dropped.includes(i)),
        groupOf,
      })
    }
  }

  // SELECT, ORDER BY, LIMIT
  const tail = `${group ? ` GROUP BY ${group}` : ''}${group && having ? ` HAVING ${having}` : ''}${c.window ? ` WINDOW ${c.window}` : ''}`
  const selectSql = `SELECT ${sel} ${source}${tail}`
  const ownSel = subqueries(sel).reduce((t, x) => t.replace(x.inner, ''), sel) // ignore aggregates inside subqueries
  const aggregate = !group && /\b(count|sum|avg|min|max|group_concat|string_agg|total)\s*\(/i.test(ownSel) && !hasWindow(sel)
  const distinct = /^distinct\b/i.test(sel.trim())

  // How rows are identified after SELECT: by group, as one aggregate row, by value (DISTINCT), or by row.
  if (!group && rkAll && prevIds) {
    if (aggregate) groupOf = Object.fromEntries(prevIds.map((id) => [id, 'agg']))
    else if (distinct) {
      try {
        const plain = sel.trim().replace(/^distinct\s+/i, '')
        const t = queryIds(db, `SELECT ${plain}, ${rkAll} AS __rk ${source}`)
        groupOf = Object.fromEntries(t.ids.map((id, i) => [id, `v${JSON.stringify(t.table.rows[i])}`]))
      } catch {
        groupOf = undefined
      }
    }
  }
  const selected = (suffix: string): { table: SqlTable; ids?: string[] } => {
    if (group) return withIds(sel, gk, `${source}${tail}${suffix}`)
    if (aggregate) {
      const table = query(db, `${selectSql}${suffix}`)
      return { table, ids: table.rows.length === 1 ? ['agg'] : undefined }
    }
    if (distinct) {
      const table = query(db, `${selectSql}${suffix}`)
      return { table, ids: valueIds(table.rows) }
    }
    return withIds(sel, rkAll, `${source}${tail}${suffix}`)
  }

  // Window functions: one stage that lines rows up by partition and shows the computed column.
  const win = hasWindow(sel) ? windowStage(db, sel, `${source}${tail}`, group ? gk : rkAll, c.window) : null
  if (win) stages.push({ ...win, groupOf })

  const picked = selected('')
  const selSay = aggregate
    ? 'The aggregate folds all the rows into one result row.'
    : distinct
      ? `Only now are the columns picked, and DISTINCT folds repeated rows into one: ${plural(picked.table.rows.length, 'row')} left.`
      : win
        ? 'The columns are picked, with the window results computed in the step before.'
        : `Only now are the columns picked: ${sel}.`
  add('SELECT', `SELECT ${sel}`, picked.table, withNotes(selSay, sel), {
    ids: picked.ids,
    groupOf,
  })
  if (order) {
    const sorted = selected(` ORDER BY ${order}`)
    add('ORDER BY', `ORDER BY ${order}`, sorted.table, `Sort the rows by ${order}.`, { ids: sorted.ids, groupOf })
  }
  if (limit) {
    const lim = selected(`${order ? ` ORDER BY ${order}` : ''} LIMIT ${limit}`)
    add('LIMIT', `LIMIT ${limit}`, lim.table, `Keep only the first ${plural(lim.table.rows.length, 'row')}.`, { ids: lim.ids, groupOf })
  }
  return { query: q, stages }
}

/* ---------------- WITH ---------------- */

/**
 * WITH a AS (...), b AS (...) SELECT ...: each named block becomes a temporary view and is
 * shown as its own stage, then the main SELECT is broken down as usual. The views are dropped after.
 */
function withRun(db: Database, q: string): SqlRun {
  const fallback = (why: string): SqlRun => ({
    query: q,
    stages: [{ name: 'SELECT', clause: q, result: query(db, q), explanation: `${why} Only the final result is shown.` }],
  })
  const recursive = /^with\s+recursive\b/i.test(q)

  const ctes: { name: string; cols: string; body: string }[] = []
  let rest = q.replace(/^with\s+(recursive\s+)?/i, '')
  for (;;) {
    const head = /^"?([A-Za-z_]\w*)"?\s*(\([^()]*\))?\s*as\s*(?:(?:not\s+)?materialized\s*)?\(/i.exec(rest)
    if (!head) return fallback('This WITH block has a shape the step view does not read yet.')
    const open = head[0].length - 1
    const end = closeParen(rest, open)
    if (end < 0) throw new Error('syntax error: a bracket in the WITH block is not closed')
    ctes.push({ name: head[1], cols: head[2] ?? '', body: rest.slice(open + 1, end).trim() })
    rest = rest.slice(end + 1).trim()
    if (rest.startsWith(',')) rest = rest.slice(1).trim()
    else break
  }
  if (!/^select\b/i.test(rest)) return fallback('The main statement after WITH is not a SELECT.')

  const made: { name: string; kind: 'VIEW' | 'TABLE' }[] = []
  try {
    const stages: SqlStage[] = []
    for (const c of ctes) {
      const self = new RegExp(`\\b${c.name}\\b`, 'i')
      if (recursive && self.test(c.body.replace(/'[^']*'/g, "''"))) {
        stages.push(...recursiveStages(db, c, made))
        continue
      }
      db.run(`CREATE TEMP VIEW "${c.name}"${c.cols} AS ${c.body}`)
      made.push({ name: c.name, kind: 'VIEW' })
      const t = query(db, `SELECT * FROM "${c.name}"`)
      stages.push({
        name: 'WITH',
        clause: `${c.name} AS (${c.body})`,
        result: t,
        explanation: `First, build the named result "${c.name}": ${plural(t.rows.length, 'row')}. From here on the query can use it like a table.`,
      })
    }
    const main = selectRun(db, rest)
    return { query: q, stages: [...stages, ...main.stages] }
  } catch (err) {
    if (!made.length && /already exists/i.test(String(err))) return fallback('A WITH name here is the same as a real table name.')
    throw err
  } finally {
    for (const v of made.reverse()) db.run(`DROP ${v.kind} IF EXISTS temp."${v.name}"`)
  }
}

const MAX_ROUNDS = 30
const MAX_REC_ROWS = 1000
const SHOW_ROUNDS = 8

/**
 * WITH RECURSIVE name AS (anchor UNION [ALL] recursive part): runs the anchor, then runs the
 * recursive part again and again, each time on only the rows the round before added, until a
 * round adds nothing. Every round is a stage, so the table can be watched growing.
 * While a round runs, "name" is a temporary table holding the previous round's new rows,
 * which is exactly what SQLite gives the recursive part. After the last round it holds every row.
 */
function recursiveStages(db: Database, c: { name: string; cols: string; body: string }, made: { name: string; kind: 'VIEW' | 'TABLE' }[]): SqlStage[] {
  const sets = setParts(c.body)
  if (!sets || sets.parts.length !== 2 || !/^union/i.test(sets.ops[0])) {
    throw new Error(`WITH RECURSIVE ${c.name} needs the shape: starting SELECT, then UNION ALL (or UNION), then the SELECT that refers to ${c.name}.`)
  }
  const [anchorSql, stepSql] = sets.parts
  const all = sets.ops[0] === 'UNION ALL'
  const anchor = query(db, anchorSql)
  const cols = c.cols ? splitTop(c.cols.slice(1, -1)).map((x) => x.replace(/"/g, '')) : anchor.columns
  if (cols.length !== anchor.columns.length) throw new Error(`WITH RECURSIVE ${c.name} names ${cols.length} columns but its first SELECT gives ${anchor.columns.length}.`)

  const columns = cols
  const rows = [...anchor.rows]
  const seen = new Set(rows.map((r) => JSON.stringify(r)))
  const ids = () => rows.map((_, i) => `r${i + 1}`) // the same ids the temp table's rowids give later, so rows stay put
  const stages: SqlStage[] = [
    {
      name: 'WITH',
      clause: anchorSql,
      result: { columns, rows: [...rows] },
      ids: ids(),
      added: rows.map((_, i) => i),
      explanation: `Round 0, the anchor: the first SELECT runs once and gives ${plural(rows.length, 'starting row')}. These go into "${c.name}".`,
    },
  ]

  const quoted = cols.map((x) => `"${x}"`).join(', ')
  db.run(`CREATE TEMP TABLE "${c.name}"(${quoted})`)
  made.push({ name: c.name, kind: 'TABLE' })
  const fill = (rs: SqlCell[][]) => {
    db.run(`DELETE FROM temp."${c.name}"`)
    for (const r of rs) db.run(`INSERT INTO temp."${c.name}" VALUES (${r.map(() => '?').join(', ')})`, r)
  }

  let fresh = anchor.rows
  let round = 0
  let stopped = false
  while (fresh.length) {
    if (++round > MAX_ROUNDS || rows.length >= MAX_REC_ROWS) {
      stopped = true
      break
    }
    fill(fresh)
    const next = query(db, stepSql).rows.filter((r) => {
      if (all) return true
      const k = JSON.stringify(r)
      if (seen.has(k)) return false
      seen.add(k)
      return true
    })
    const from = rows.length
    rows.push(...next)
    if (round <= SHOW_ROUNDS || !next.length) {
      stages.push({
        name: 'RECURSE',
        clause: stepSql,
        result: { columns, rows: [...rows] },
        ids: ids(),
        added: next.map((_, i) => from + i),
        explanation: next.length
          ? `Round ${round}: the recursive SELECT runs on the ${plural(fresh.length, 'row')} added last round and adds ${plural(next.length, 'new row')} (highlighted).`
          : `Round ${round}: the recursive SELECT finds no new rows, so the recursion stops. "${c.name}" has ${plural(rows.length, 'row')}.`,
      })
    }
    fresh = next
  }
  if (stopped || round > SHOW_ROUNDS) {
    stages.push({
      name: 'RECURSE',
      clause: stepSql,
      result: { columns, rows: [...rows] },
      ids: ids(),
      explanation: stopped
        ? `The recursion was still adding rows after ${MAX_ROUNDS} rounds, so the step view stopped it here with ${plural(rows.length, 'row')}. Give the recursive SELECT a WHERE that ends it, or the real query never finishes.`
        : `After ${round} rounds, "${c.name}" has ${plural(rows.length, 'row')}.`,
    })
  }
  fill(rows) // from here on, the main query sees every row
  return stages
}

/* ---------------- INSERT / UPDATE / DELETE ---------------- */

function crudRun(db: Database, q: string, kind: 'insert' | 'update' | 'delete'): SqlRun {
  const target =
    kind === 'insert'
      ? /insert\s+(?:or\s+\w+\s+)?into\s+"?(\w+)"?/i.exec(q)
      : kind === 'update'
        ? /update\s+(?:or\s+\w+\s+)?"?(\w+)"?/i.exec(q)
        : /delete\s+from\s+"?(\w+)"?/i.exec(q)
  if (!target) throw new Error('syntax error: could not find the table name')
  const table = target[1]
  const snapshot = (): { table: SqlTable; ids?: string[] } => {
    try {
      return queryIds(db, `SELECT *, 'r' || rowid AS __rk FROM "${table}"`)
    } catch {
      return { table: query(db, `SELECT * FROM "${table}"`) }
    }
  }
  const { table: before, ids: beforeIds } = snapshot()
  db.run(q)
  const changed = db.getRowsModified()
  const { table: after, ids: afterIds } = snapshot()
  const name = kind.toUpperCase() as 'INSERT' | 'UPDATE' | 'DELETE'

  const stages: SqlStage[] = [
    { name: 'BEFORE', clause: `${table} before`, result: before, explanation: `The ${table} table before the change: ${plural(before.rows.length, 'row')}.`, ids: beforeIds },
  ]
  if (kind === 'delete') {
    stages.push({
      name,
      clause: q,
      input: before,
      inputIds: beforeIds,
      dropped: unmatched(before, after),
      result: after,
      ids: afterIds,
      explanation: `${plural(changed, 'row')} deleted. ${plural(after.rows.length, 'row')} remain. Without a WHERE, DELETE removes every row.`,
    })
  } else {
    stages.push({
      name,
      clause: q,
      result: after,
      ids: afterIds,
      added: unmatched(after, before),
      explanation:
        kind === 'insert'
          ? `${plural(changed, 'row')} added (highlighted). The table now has ${after.rows.length}.`
          : `${plural(changed, 'row')} updated (highlighted). Without a WHERE, UPDATE changes every row.`,
    })
  }
  return { query: q, stages }
}

/* ---------------- entry point ---------------- */

/** Removes line comments (--) and block comments (outside quoted text), so they never confuse the clause splitter. */
function stripComments(sql: string): string {
  let out = ''
  let quote: string | null = null
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i]
    if (quote) {
      out += ch
      if (ch === quote) quote = null
    } else if (ch === "'" || ch === '"') {
      quote = ch
      out += ch
    } else if (ch === '-' && sql[i + 1] === '-') {
      while (i < sql.length && sql[i] !== '\n') i++
      out += '\n'
    } else if (ch === '/' && sql[i + 1] === '*') {
      const end = sql.indexOf('*/', i + 2)
      i = end < 0 ? sql.length : end + 1
      out += ' '
    } else out += ch
  }
  return out
}

export function runQuery(db: Database, raw: string): SqlRun {
  const q = stripComments(raw).trim().replace(/;+\s*$/, '')
  if (!q) return { query: raw, stages: [], error: 'Write a query first, or pick an example.' }
  if (mask(q).includes(';')) return { query: raw, stages: [], error: 'Run one statement at a time. Remove the extra semicolon and what follows it.' }
  const kind = /^\s*(\w+)/.exec(q)?.[1].toLowerCase()
  try {
    if (kind === 'select') return selectRun(db, q)
    if (kind === 'with') return withRun(db, q)
    if (kind === 'insert' || kind === 'update' || kind === 'delete') return crudRun(db, q, kind)
    return { query: raw, stages: [], error: 'The playground runs SELECT (optionally after WITH), INSERT, UPDATE and DELETE. Start your statement with one of those.' }
  } catch (err) {
    return { query: raw, stages: [], error: friendlyError(err) }
  }
}
