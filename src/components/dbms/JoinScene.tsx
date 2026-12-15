import { useMemo, useState } from 'react'
import { PlayerBar } from '../../engine/player/PlayerBar'
import { usePlayer } from '../../engine/player/usePlayer'
import { CodeLines } from '../CodeLines'

type JoinType = 'INNER' | 'LEFT' | 'RIGHT' | 'FULL'
type Cell = string | number | null

const STUDENTS: [number, string][] = [[1, 'Riya'], [2, 'Arjun'], [3, 'Sana']]
const ENROLLMENTS: [number, string][] = [[1, 'DBMS'], [1, 'DSA'], [2, 'OS'], [7, 'Networks']]

const TYPES: { id: JoinType; label: string; keepLeft: boolean; keepRight: boolean }[] = [
  { id: 'INNER', label: 'INNER', keepLeft: false, keepRight: false },
  { id: 'LEFT', label: 'LEFT', keepLeft: true, keepRight: false },
  { id: 'RIGHT', label: 'RIGHT', keepLeft: false, keepRight: true },
  { id: 'FULL', label: 'FULL OUTER', keepLeft: true, keepRight: true },
]

interface Step {
  left: number | null
  right: number[]
  rows: Cell[][]
  fresh: number
  say: string
}

/** Builds the walk: one step per student, then (RIGHT / FULL) the enrollments nobody matched. */
function buildSteps(t: (typeof TYPES)[number]): Step[] {
  const rows: Cell[][] = []
  const steps: Step[] = [{ left: null, right: [], rows: [], fresh: 0, say: `Two tables share the student id. ${t.id === 'FULL' ? 'FULL OUTER JOIN' : `${t.id} JOIN`} will pair each student with the enrollments that have the same id.` }]
  const used = new Set<number>()
  STUDENTS.forEach(([id, name], i) => {
    const hits = ENROLLMENTS.flatMap(([sid], j) => (sid === id ? [j] : []))
    hits.forEach((j) => used.add(j))
    const before = rows.length
    if (hits.length) hits.forEach((j) => rows.push([id, name, ENROLLMENTS[j][0], ENROLLMENTS[j][1]]))
    else if (t.keepLeft) rows.push([id, name, null, null])
    const say = hits.length
      ? `${name} (id ${id}) matches ${hits.length} enrollment${hits.length > 1 ? 's' : ''}, so ${hits.length} row${hits.length > 1 ? 's are' : ' is'} added.${hits.length > 1 ? ' One student can produce several rows.' : ''}`
      : t.keepLeft
        ? `${name} (id ${id}) matches nothing. ${t.id === 'FULL' ? 'FULL' : 'LEFT'} JOIN keeps every left row anyway, with NULL for the enrollment columns.`
        : `${name} (id ${id}) matches nothing, so ${t.id} JOIN drops that row.`
    steps.push({ left: i, right: hits, rows: [...rows], fresh: rows.length - before, say })
  })
  const orphans = ENROLLMENTS.flatMap((_, j) => (used.has(j) ? [] : [j]))
  if (orphans.length) {
    const before = rows.length
    if (t.keepRight) orphans.forEach((j) => rows.push([null, null, ENROLLMENTS[j][0], ENROLLMENTS[j][1]]))
    steps.push({
      left: null,
      right: orphans,
      rows: [...rows],
      fresh: rows.length - before,
      say: t.keepRight
        ? `The ${ENROLLMENTS[orphans[0]][1]} enrollment is for student 7, who is not in students. ${t.id} JOIN keeps every right row, so it is added with NULL for the student columns.`
        : `The ${ENROLLMENTS[orphans[0]][1]} enrollment (student 7) never matched a student, so it is left out.`,
    })
  }
  steps.push({ left: null, right: [], rows: [...rows], fresh: 0, say: `Done: ${rows.length} rows. ${SUMMARY[t.id]}` })
  return steps
}

const SUMMARY: Record<JoinType, string> = {
  INNER: 'INNER JOIN keeps only pairs that match on both sides.',
  LEFT: 'LEFT JOIN keeps every student, matched or not.',
  RIGHT: 'RIGHT JOIN keeps every enrollment, matched or not. It is a LEFT JOIN with the tables swapped.',
  FULL: 'FULL OUTER JOIN keeps everything from both sides.',
}

/** Two overlapping circles: the shaded parts are the rows the join keeps. */
function Venn({ keepLeft, keepRight }: { keepLeft: boolean; keepRight: boolean }) {
  return (
    <svg viewBox="0 0 150 104" className="h-24 w-auto" role="img" aria-label={`Kept: ${keepLeft ? 'all of students, ' : ''}the overlap${keepRight ? ', all of enrollments' : ''}`}>
      <defs>
        <clipPath id="vl"><circle cx="54" cy="42" r="34" /></clipPath>
      </defs>
      <circle cx="54" cy="42" r="34" className={keepLeft ? 'fill-trace/35' : 'fill-transparent'} />
      <circle cx="96" cy="42" r="34" className={keepRight ? 'fill-trace/35' : 'fill-transparent'} />
      <circle cx="96" cy="42" r="34" clipPath="url(#vl)" className="fill-trace/70" />
      <circle cx="54" cy="42" r="34" className="fill-none stroke-ink-3" strokeWidth="1.5" />
      <circle cx="96" cy="42" r="34" className="fill-none stroke-ink-3" strokeWidth="1.5" />
      <text x="40" y="100" className="fill-ink-2 font-mono text-[10px]" textAnchor="middle">students</text>
      <text x="110" y="100" className="fill-ink-2 font-mono text-[10px]" textAnchor="middle">enrollments</text>
    </svg>
  )
}

const td = 'whitespace-nowrap px-2.5 py-1.5 tabular-nums'
const th = 'whitespace-nowrap px-2.5 py-1.5 text-left font-mono text-[12px] font-medium text-ink-3'

function MiniTable({ title, cols, rows, tone }: { title: string; cols: string[]; rows: Cell[][]; tone: (i: number) => string }) {
  return (
    <div className="min-w-0">
      <p className="mb-1.5 font-mono text-[13px] font-semibold">{title}</p>
      <div className="overflow-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-[13px]">
          <thead className="bg-paper-2">
            <tr>{cols.map((c) => <th key={c} scope="col" className={th}>{c}</th>)}</tr>
          </thead>
          <tbody className="font-mono">
            {rows.map((r, i) => (
              <tr key={i} className={`border-t border-line/70 transition-colors duration-300 ${tone(i)}`}>
                {r.map((c, k) => <td key={k} className={td}>{c === null ? <span className="italic text-ink-3">NULL</span> : c}</td>)}
              </tr>
            ))}
            {!rows.length && (
              <tr><td colSpan={cols.length} className="px-3 py-4 text-center font-sans text-ink-3">No rows yet.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** Step-through of INNER, LEFT, RIGHT and FULL joins on two tiny tables, with a Venn diagram of what is kept. */
export function JoinScene() {
  const [type, setType] = useState<JoinType>('INNER')
  const t = TYPES.find((x) => x.id === type)!
  const steps = useMemo(() => buildSteps(t), [t])
  const player = usePlayer(steps.length, 2000)
  const step = steps[player.index]
  const done = player.index === steps.length - 1

  // A side row's colour once the walk has reached it: matched, kept with NULLs, or dropped.
  const seenLeft = step.left ?? (player.index === 0 ? -1 : STUDENTS.length)
  const leftTone = (i: number) => {
    if (i === step.left) return 'bg-mark text-mark-ink'
    if (i >= seenLeft) return 'text-ink'
    const matched = ENROLLMENTS.some(([sid]) => sid === STUDENTS[i][0])
    return matched ? 'bg-keep/12 text-ink' : t.keepLeft ? 'bg-mark/25 text-ink' : 'bg-drop/8 text-drop line-through decoration-drop/60'
  }
  const reachedOrphans = step.left === null && player.index > STUDENTS.length
  const rightTone = (j: number) => {
    if (step.right.includes(j)) return 'bg-mark text-mark-ink'
    const owner = STUDENTS.findIndex(([id]) => id === ENROLLMENTS[j][0])
    if (owner >= 0) return owner < seenLeft ? 'bg-keep/12 text-ink' : 'text-ink'
    if (!reachedOrphans) return 'text-ink'
    return t.keepRight ? 'bg-mark/25 text-ink' : 'bg-drop/8 text-drop line-through decoration-drop/60'
  }

  const sql = `SELECT s.id, s.name, e.student_id, e.course
FROM students s
${t.id === 'FULL' ? 'FULL OUTER' : t.id} JOIN enrollments e
  ON e.student_id = s.id;`

  return (
    <figure className="flex flex-col gap-3" aria-label="Join animation">
      <div role="radiogroup" aria-label="Join type" className="flex flex-wrap gap-1 self-start rounded-lg border border-line bg-surface p-1">
        {TYPES.map((x) => (
          <button
            key={x.id}
            type="button"
            role="radio"
            aria-checked={x.id === type}
            onClick={() => {
              setType(x.id)
              player.reset()
            }}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${x.id === type ? 'bg-ink text-on-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="overflow-hidden rounded-xl border border-line">
          <CodeLines code={sql} lang="sql" />
        </div>
        <div className="flex items-center justify-center rounded-xl border border-line bg-surface px-3">
          <Venn keepLeft={t.keepLeft} keepRight={t.keepRight} />
        </div>
      </div>

      <div className="grid gap-3 rounded-xl border border-line bg-surface p-3 sm:grid-cols-2">
        <MiniTable title="students (left)" cols={['id', 'name']} rows={STUDENTS} tone={leftTone} />
        <MiniTable title="enrollments (right)" cols={['student_id', 'course']} rows={ENROLLMENTS} tone={rightTone} />
        <div className="sm:col-span-2">
          <MiniTable
            title={`Result: ${step.rows.length} row${step.rows.length === 1 ? '' : 's'}`}
            cols={['s.id', 's.name', 'e.student_id', 'e.course']}
            rows={step.rows}
            tone={(i) => (!done && i >= step.rows.length - step.fresh ? 'bg-keep/20 text-ink' : 'text-ink')}
          />
        </div>
      </div>

      <p className="border-l-2 border-mark pl-3 text-[15px] leading-snug" aria-live="polite">{step.say}</p>
      <PlayerBar player={player} />
    </figure>
  )
}
