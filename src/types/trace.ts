/*
  Shared contracts between the UI and the two engines.
  Agree on these before building the engines, then change them together.
*/

/* ---------- Python visualizer (Pyodide + sys.settrace in a Web Worker) ---------- */

/** A value as the renderer sees it. Heap objects are referenced by id. */
export type PyValue =
  | { kind: 'prim'; type: 'int' | 'float' | 'str' | 'bool' | 'None' | 'other'; repr: string }
  | { kind: 'ref'; id: number }

export type HeapObject =
  | { id: number; type: 'list' | 'tuple' | 'set'; items: PyValue[] }
  | { id: number; type: 'dict'; entries: [PyValue, PyValue][] }
  | { id: number; type: 'instance'; className: string; attrs: Record<string, PyValue> }
  | { id: number; type: 'function'; name: string }

export interface Frame {
  /** Function name, or "<module>" for the top level. */
  name: string
  line: number
  locals: Record<string, PyValue>
}

export interface TraceStep {
  /** 1-based line number that is about to run (or just returned). */
  line: number
  event: 'line' | 'call' | 'return' | 'exception'
  /** Outermost first; the last frame is the one running now. */
  stack: Frame[]
  heap: Record<number, HeapObject>
  /** Everything printed so far, so stepping back restores output too. */
  stdout: string
  returnValue?: PyValue
  error?: { type: string; message: string }
}

export interface Trace {
  code: string
  steps: TraceStep[]
  /** True when the run hit the step or time cap and was cut short. */
  truncated: boolean
  /** Set when the program could not start (syntax error) or crashed. */
  error?: { type: string; message: string; line?: number | null }
}

/* ---------- SQL visualizer (sql.js, staged sub-queries) ---------- */

export type SqlStageName =
  | 'FROM' | 'JOIN' | 'WHERE' | 'GROUP BY' | 'HAVING' | 'SELECT' | 'ORDER BY' | 'LIMIT'
  /** Data-change statements (CRUD): the table before, then the change. */
  | 'BEFORE' | 'INSERT' | 'UPDATE' | 'DELETE'
  /** A subquery or a WITH block, run on its own before the query that uses it. */
  | 'SUBQUERY' | 'WITH'
  /** Set operators that combine the results of two SELECTs. */
  | 'UNION' | 'UNION ALL' | 'INTERSECT' | 'EXCEPT'
  /** Window functions (OVER), and the rounds of a WITH RECURSIVE block. */
  | 'WINDOW' | 'RECURSE'

export type SqlCell = string | number | null

export interface SqlTable {
  columns: string[]
  rows: SqlCell[][]
}

export interface SqlStage {
  name: SqlStageName
  /** The fragment of the user's query this stage corresponds to. */
  clause: string
  /** The table as it stands after this stage (dropped rows are not in it). */
  result: SqlTable
  /** Rows that went into this stage. Present when rows can be dropped (WHERE, HAVING, DELETE). */
  input?: SqlTable
  /** Indexes into `input.rows` that this stage removed. */
  dropped?: number[]
  /** Indexes into `result.rows` that are new or changed (INSERT, UPDATE). */
  added?: number[]
  /** One plain sentence: what this stage did to the rows. */
  explanation: string
  /** A stable id per row of `result` (see engine/sql/ids.ts), so rows can be animated between stages. */
  ids?: string[]
  /** The same for the rows of `input`. */
  inputIds?: string[]
  /** Once rows are grouped: which group each earlier row id was folded into. */
  groupOf?: Record<string, string>
  /** Window functions: which partition each shown row belongs to (0, 1, 2, …), drawn as colour bands. */
  bands?: number[]
  /** Columns this stage computed (window functions), drawn highlighted. */
  marked?: number[]
}

export interface SqlRun {
  query: string
  stages: SqlStage[]
  error?: string
}
