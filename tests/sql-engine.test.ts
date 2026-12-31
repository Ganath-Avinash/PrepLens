import { describe, expect, it } from 'vitest'
import initSqlJs from 'sql.js'
import { sqlExamples } from '../src/data/sqlExamples'
import { interviewQuestions } from '../src/data/sqlInterview'
import { DATASETS } from '../src/engine/sql/seed'
import type { DatasetId } from '../src/engine/sql/seed'
import { query, runQuery } from '../src/engine/sql/stages'

const SQL = await initSqlJs()
const dbFor = (id: DatasetId = 'school') => {
  const db = new SQL.Database()
  db.run(DATASETS[id].seed)
  return db
}
const isRead = (sql: string) => /^\s*(select|with)\b/i.test(sql)
const lastTable = (sql: string, db?: DatasetId) => runQuery(dbFor(db), sql).stages.at(-1)!.result

/** The promise of the playground: the last picture is exactly what SQLite itself answers. */
function sameAsSqlite(sql: string, id?: DatasetId) {
  const run = runQuery(dbFor(id), sql)
  expect(run.error).toBeUndefined()
  expect(run.stages.length).toBeGreaterThan(0)
  expect(run.stages.at(-1)!.result).toEqual(query(dbFor(id), sql))
}

describe('every example ends with the real SQLite answer', () => {
  it.each(sqlExamples.filter((e) => isRead(e.sql)).map((e) => [e.id, e] as const))('%s', (_id, e) => sameAsSqlite(e.sql, e.db))
})

describe('every interview answer ends with the real SQLite answer', () => {
  it.each(interviewQuestions.filter((q) => isRead(q.sql)).map((q) => [q.id, q] as const))('%s', (_id, q) => sameAsSqlite(q.sql, 'company'))

  // These change data instead of returning rows, so compare the table that is left.
  it.each(interviewQuestions.filter((q) => !isRead(q.sql)).map((q) => [q.id, q] as const))('%s (changes data)', (_id, q) => {
    const db = dbFor('company')
    db.run(q.sql)
    expect(lastTable(q.sql, 'company').rows).toEqual(query(db, `SELECT * FROM ${q.tables[0]}`).rows)
  })
})

describe('stages', () => {
  it('come in the order SQL runs them, not the order they are written', () => {
    const { stages } = runQuery(dbFor(), 'SELECT city, COUNT(*) FROM students WHERE score > 60 GROUP BY city HAVING COUNT(*) > 1 ORDER BY city LIMIT 2')
    expect(stages.map((s) => s.name)).toEqual(['FROM', 'WHERE', 'GROUP BY', 'HAVING', 'SELECT', 'ORDER BY', 'LIMIT'])
  })

  it('WHERE marks exactly the rows it removes', () => {
    const where = runQuery(dbFor(), 'SELECT name FROM students WHERE score >= 80').stages.find((s) => s.name === 'WHERE')!
    const score = where.input!.columns.indexOf('score')
    const removed = where.input!.rows.flatMap((r, i) => (Number(r[score] ?? -1) >= 80 ? [] : [i]))
    expect([...where.dropped!].sort((a, b) => a - b)).toEqual(removed)
    expect(where.result.rows.length + removed.length).toBe(where.input!.rows.length)
  })

  it('gives every row its own id, so rows can move between stages', () => {
    for (const s of runQuery(dbFor(), 'SELECT name, city FROM students WHERE score > 60 ORDER BY city').stages) {
      if (!s.ids) continue
      expect(s.ids).toHaveLength(s.result.rows.length)
      expect(new Set(s.ids).size).toBe(s.ids.length)
    }
  })
})

describe('changing data', () => {
  const count = (sql: string) => lastTable(sql).rows.length
  const before = query(dbFor(), 'SELECT * FROM students').rows.length

  it('INSERT adds one row', () => expect(count("INSERT INTO students (id, name, city, score) VALUES (99, 'Test', 'Pune', 50)")).toBe(before + 1))
  it('DELETE removes only the matching rows', () => {
    const gone = query(dbFor(), 'SELECT * FROM students WHERE score < 65').rows.length
    expect(gone).toBeGreaterThan(0)
    expect(count('DELETE FROM students WHERE score < 65')).toBe(before - gone)
  })
  it('UPDATE keeps the number of rows', () => expect(count("UPDATE students SET score = 1 WHERE city = 'Pune'")).toBe(before))
})

describe('mistakes get a message instead of a crash', () => {
  it.each([
    ['nothing typed', '   '],
    ['two statements', 'SELECT 1; SELECT 2'],
    ['a statement that is not allowed', 'DROP TABLE students'],
    ['a table that does not exist', 'SELECT * FROM nowhere'],
    ['broken SQL', 'SELECT FROM WHERE'],
  ])('%s', (_name, sql) => {
    const run = runQuery(dbFor(), sql)
    expect(run.error).toBeTruthy()
    expect(run.stages).toEqual([])
  })

  it('ignores a semicolon inside text and in comments', () => {
    expect(runQuery(dbFor(), "SELECT 'a;b' AS x -- one; two").error).toBeUndefined()
  })
})
