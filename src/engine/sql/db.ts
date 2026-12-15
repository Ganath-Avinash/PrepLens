import initSqlJs from 'sql.js'
import type { Database, SqlJsStatic } from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'
import { SEED_SQL } from './seed'

let engine: Promise<SqlJsStatic> | null = null

/** Loads the SQLite WebAssembly module once and reuses it. */
export function loadSql(): Promise<SqlJsStatic> {
  engine ??= initSqlJs({ locateFile: () => wasmUrl })
  return engine
}

/** A brand-new in-memory database holding the sample data (or the given seed). */
export async function freshDb(seed: string = SEED_SQL): Promise<Database> {
  const SQL = await loadSql()
  const db = new SQL.Database()
  db.run(seed)
  return db
}
