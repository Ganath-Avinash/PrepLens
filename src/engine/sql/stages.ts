/*
  The SQL stage engine.

  Takes one statement and returns the table after each clause, in the order
  SQLite really runs them (FROM, JOIN, WHERE, GROUP BY, HAVING, SELECT,
  ORDER BY, LIMIT). Each stage is a small query built from the user's own
  clauses, so the numbers shown are real, not simulated.

  Supported: one SELECT with JOIN / WHERE / GROUP BY / HAVING / ORDER BY /
  LIMIT, plus INSERT / UPDATE / DELETE. Anything else (UNION, WITH, ...) falls
  back to showing only the final result with a clear note.
*/
import type { Database } from 'sql.js'
import type { SqlCell, SqlRun, SqlStage, SqlStageName, SqlTable } from '../../types/trace'
import { SCHEMA } from './seed'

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

const KEYS = ['select', 'from', 'where', 'group by', 'having', 'order by', 'limit'] as const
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
    refs.push({ alias, cols })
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
  if (table) return `There is no table called "${table[1]}". Tables you can use: ${SCHEMA.map((t) => t.table).join(', ')}.`
  const column = /no such column: (\S+)/i.exec(msg)
  if (column) return `There is no column called "${column[1]}" here. Check the spelling against the Tables panel.`
  if (/syntax error/i.test(msg)) return `SQL could not read this query (${msg.replace(/^.*?: /, '')}). Check commas, quotes and the spelling of keywords.`
  if (/ambiguous column/i.test(msg)) return `${msg}. Put the table name or alias in front of the column, like s.id.`
  return msg
}

/* ---------------- SELECT ---------------- */

function selectRun(db: Database, q: string): SqlRun {
  const c = clauses(q)
  if (!c) {
    return {
      query: q,
      stages: [
        {
          name: 'SELECT',
          clause: q,
          result: query(db, q),
          explanation: 'This query uses something the step view does not break down yet (UNION, WITH or a similar form), so only the final result is shown.',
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

  // FROM, then one stage per JOIN
  let prevRows = 0
  const first = query(db, `SELECT ${projection(refs, 0)} FROM ${base}`)
  add('FROM', `FROM ${base}`, first, `Start with every row of ${base.split(/\s+/)[0]}: ${plural(first.rows.length, 'row')}.`)
  prevRows = first.rows.length
  joins.forEach((j, i) => {
    const t = query(db, `SELECT ${projection(refs, i + 1)} FROM ${fromSql(i + 1)}`)
    const n = t.rows.length
    const note =
      n > prevRows
        ? 'Some rows matched more than once, so the table grew.'
        : n < prevRows
          ? 'Rows with no match were dropped.'
          : 'Every row kept exactly one match.'
    add('JOIN', j, t, `${j.split(/\s+on\s+/i)[0].trim()}: now ${plural(n, 'row')} (was ${prevRows}). ${note}`)
    prevRows = n
  })
  let source = `FROM ${fullFrom}`

  // WHERE: show the rows going in, flag the ones that fail
  if (where) {
    const t = query(db, `SELECT ${fullProj}, CASE WHEN (${where}) THEN 1 ELSE 0 END AS __keep ${source}`)
    const keepAt = t.columns.length - 1
    const input: SqlTable = { columns: t.columns.slice(0, keepAt), rows: t.rows.map((r) => r.slice(0, keepAt)) }
    const dropped = t.rows.flatMap((r, i) => (r[keepAt] ? [] : [i]))
    const result: SqlTable = { columns: input.columns, rows: input.rows.filter((_, i) => !dropped.includes(i)) }
    add('WHERE', `WHERE ${where}`, result, `${result.rows.length} of ${plural(input.rows.length, 'row')} passed. ${plural(dropped.length, 'row')} dropped.`, { input, dropped })
    prevRows = result.rows.length
    source += ` WHERE ${where}`
  }

  // GROUP BY and HAVING
  if (group) {
    const t = query(db, `SELECT ${group}, COUNT(*) AS rows_in_group ${source} GROUP BY ${group}`)
    add('GROUP BY', `GROUP BY ${group}`, t, `${plural(prevRows, 'row')} folded into ${plural(t.rows.length, 'group')} by ${group}. rows_in_group counts the rows in each group.`)
    prevRows = t.rows.length
    if (having) {
      const h = query(db, `SELECT ${group}, COUNT(*) AS rows_in_group, CASE WHEN (${having}) THEN 1 ELSE 0 END AS __keep ${source} GROUP BY ${group}`)
      const keepAt = h.columns.length - 1
      const input: SqlTable = { columns: h.columns.slice(0, keepAt), rows: h.rows.map((r) => r.slice(0, keepAt)) }
      const dropped = h.rows.flatMap((r, i) => (r[keepAt] ? [] : [i]))
      const result: SqlTable = { columns: input.columns, rows: input.rows.filter((_, i) => !dropped.includes(i)) }
      add('HAVING', `HAVING ${having}`, result, `${result.rows.length} of ${plural(input.rows.length, 'group')} passed. HAVING filters groups, WHERE filters rows.`, { input, dropped })
    }
  }

  // SELECT, ORDER BY, LIMIT
  const tail = `${group ? ` GROUP BY ${group}` : ''}${group && having ? ` HAVING ${having}` : ''}`
  const selectSql = `SELECT ${sel} ${source}${tail}`
  const selected = query(db, selectSql)
  const aggregate = !group && /\b(count|sum|avg|min|max)\s*\(/i.test(sel)
  add('SELECT', `SELECT ${sel}`, selected, aggregate ? 'The aggregate folds all the rows into one result row.' : `Only now are the columns picked: ${sel}.`)
  if (order) {
    add('ORDER BY', `ORDER BY ${order}`, query(db, `${selectSql} ORDER BY ${order}`), `Sort the rows by ${order}.`)
  }
  if (limit) {
    const lim = query(db, `${selectSql}${order ? ` ORDER BY ${order}` : ''} LIMIT ${limit}`)
    add('LIMIT', `LIMIT ${limit}`, lim, `Keep only the first ${plural(lim.rows.length, 'row')}.`)
  }
  return { query: q, stages }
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
  const before = query(db, `SELECT * FROM "${table}"`)
  db.run(q)
  const changed = db.getRowsModified()
  const after = query(db, `SELECT * FROM "${table}"`)
  const name = kind.toUpperCase() as 'INSERT' | 'UPDATE' | 'DELETE'

  const stages: SqlStage[] = [
    { name: 'BEFORE', clause: `${table} before`, result: before, explanation: `The ${table} table before the change: ${plural(before.rows.length, 'row')}.` },
  ]
  if (kind === 'delete') {
    stages.push({
      name,
      clause: q,
      input: before,
      dropped: unmatched(before, after),
      result: after,
      explanation: `${plural(changed, 'row')} deleted. ${plural(after.rows.length, 'row')} remain. Without a WHERE, DELETE removes every row.`,
    })
  } else {
    stages.push({
      name,
      clause: q,
      result: after,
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

export function runQuery(db: Database, raw: string): SqlRun {
  const q = raw.trim().replace(/;+\s*$/, '')
  if (!q) return { query: raw, stages: [], error: 'Write a query first, or pick an example.' }
  if (mask(q).includes(';')) return { query: raw, stages: [], error: 'Run one statement at a time. Remove the extra semicolon and what follows it.' }
  const kind = /^\s*(\w+)/.exec(q)?.[1].toLowerCase()
  try {
    if (kind === 'select') return selectRun(db, q)
    if (kind === 'insert' || kind === 'update' || kind === 'delete') return crudRun(db, q, kind)
    return { query: raw, stages: [], error: 'The playground runs SELECT, INSERT, UPDATE and DELETE. Start your statement with one of those.' }
  } catch (err) {
    return { query: raw, stages: [], error: friendlyError(err) }
  }
}
