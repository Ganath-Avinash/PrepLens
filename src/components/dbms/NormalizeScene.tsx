import { PlayerBar } from '../../engine/player/PlayerBar'
import { usePlayer } from '../../engine/player/usePlayer'

type Cell = string | number

interface Table {
  name: string
  cols: string[]
  /** Columns that make up the primary key. */
  key: string[]
  rows: Cell[][]
}

interface Step {
  form: 'UNF' | '1NF' | '2NF' | '3NF'
  tables: Table[]
  /** "table.column" cells to highlight as the problem this step points at. */
  mark: string[]
  say: string
}

const RAW: Table = {
  name: 'enrollment_sheet',
  cols: ['student_id', 'name', 'dept', 'dept_head', 'courses'],
  key: ['student_id'],
  rows: [
    [1, 'Riya', 'CSE', 'Dr. Rao', 'DB1 Databases (A), DS1 Data Str. (B)'],
    [2, 'Arjun', 'ECE', 'Dr. Sen', 'DB1 Databases (C)'],
    [3, 'Meera', 'CSE', 'Dr. Rao', 'DS1 Data Str. (A), OS1 Op. Systems (B)'],
  ],
}

const ONE_NF: Table = {
  name: 'enrollment_sheet',
  cols: ['student_id', 'course_id', 'name', 'dept', 'dept_head', 'title', 'grade'],
  key: ['student_id', 'course_id'],
  rows: [
    [1, 'DB1', 'Riya', 'CSE', 'Dr. Rao', 'Databases', 'A'],
    [1, 'DS1', 'Riya', 'CSE', 'Dr. Rao', 'Data Str.', 'B'],
    [2, 'DB1', 'Arjun', 'ECE', 'Dr. Sen', 'Databases', 'C'],
    [3, 'DS1', 'Meera', 'CSE', 'Dr. Rao', 'Data Str.', 'A'],
    [3, 'OS1', 'Meera', 'CSE', 'Dr. Rao', 'Op. Systems', 'B'],
  ],
}

const COURSES: Table = {
  name: 'courses',
  cols: ['course_id', 'title'],
  key: ['course_id'],
  rows: [['DB1', 'Databases'], ['DS1', 'Data Str.'], ['OS1', 'Op. Systems']],
}

const ENROLLMENTS: Table = {
  name: 'enrollments',
  cols: ['student_id', 'course_id', 'grade'],
  key: ['student_id', 'course_id'],
  rows: [[1, 'DB1', 'A'], [1, 'DS1', 'B'], [2, 'DB1', 'C'], [3, 'DS1', 'A'], [3, 'OS1', 'B']],
}

const STUDENTS_2NF: Table = {
  name: 'students',
  cols: ['student_id', 'name', 'dept', 'dept_head'],
  key: ['student_id'],
  rows: [[1, 'Riya', 'CSE', 'Dr. Rao'], [2, 'Arjun', 'ECE', 'Dr. Sen'], [3, 'Meera', 'CSE', 'Dr. Rao']],
}

const STUDENTS_3NF: Table = {
  name: 'students',
  cols: ['student_id', 'name', 'dept'],
  key: ['student_id'],
  rows: [[1, 'Riya', 'CSE'], [2, 'Arjun', 'ECE'], [3, 'Meera', 'CSE']],
}

const DEPTS: Table = {
  name: 'departments',
  cols: ['dept', 'head'],
  key: ['dept'],
  rows: [['CSE', 'Dr. Rao'], ['ECE', 'Dr. Sen']],
}

const STEPS: Step[] = [
  {
    form: 'UNF',
    tables: [RAW],
    mark: ['enrollment_sheet.courses'],
    say: 'Unnormalized: the courses cell holds a whole list. You cannot easily ask "who took DB1?" or sort by grade, because three facts are packed into one cell.',
  },
  {
    form: '1NF',
    tables: [ONE_NF],
    mark: [],
    say: '1NF: one value per cell. Each course gets its own row, so the key becomes the pair (student_id, course_id).',
  },
  {
    form: '1NF',
    tables: [ONE_NF],
    mark: ['enrollment_sheet.name', 'enrollment_sheet.dept', 'enrollment_sheet.dept_head', 'enrollment_sheet.title'],
    say: 'But look at the repeats. name, dept and dept_head depend only on student_id, and title only on course_id: part of the key, not all of it. That is a partial dependency. Rename a course and you must fix several rows.',
  },
  {
    form: '2NF',
    tables: [STUDENTS_2NF, COURSES, ENROLLMENTS],
    mark: [],
    say: '2NF: move each partial dependency into its own table. Student facts go to students, course facts to courses. Only grade really needs both ids, so it stays in enrollments.',
  },
  {
    form: '2NF',
    tables: [STUDENTS_2NF, COURSES, ENROLLMENTS],
    mark: ['students.dept_head'],
    say: 'One repeat is left: Dr. Rao appears for every CSE student. dept_head depends on dept, and dept depends on student_id. A non-key column depending on another non-key column is a transitive dependency.',
  },
  {
    form: '3NF',
    tables: [STUDENTS_3NF, DEPTS, COURSES, ENROLLMENTS],
    mark: [],
    say: '3NF: departments gets its own table. Now every fact is stored once: change the CSE head in one row and the whole database agrees. A JOIN puts the original sheet back together.',
  },
]

const FORMS = ['UNF', '1NF', '2NF', '3NF'] as const

function TableCard({ t, mark }: { t: Table; mark: string[] }) {
  return (
    <div className="min-w-0 transition-all duration-500 starting:translate-y-2 starting:opacity-0 motion-reduce:transition-none">
      <p className="mb-1.5 font-mono text-[13px] font-semibold">{t.name}</p>
      <div className="overflow-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-[13px]">
          <thead className="bg-paper-2">
            <tr>
              {t.cols.map((c) => (
                <th key={c} scope="col" className="whitespace-nowrap px-2.5 py-1.5 text-left font-mono text-[12px] font-medium text-ink-3">
                  {t.key.includes(c) ? <span className="text-ink underline decoration-trace decoration-2 underline-offset-4" title="Part of the primary key">{c}</span> : c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="font-mono">
            {t.rows.map((r, i) => (
              <tr key={i} className="border-t border-line/70">
                {r.map((cell, k) => (
                  <td
                    key={k}
                    className={`whitespace-nowrap px-2.5 py-1.5 transition-colors duration-300 ${mark.includes(`${t.name}.${t.cols[k]}`) ? 'bg-mark/35 text-ink' : 'text-ink'}`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

/** One enrollment sheet taken from unnormalized to 3NF, with the problem cells highlighted at each step. */
export function NormalizeScene() {
  const player = usePlayer(STEPS.length, 3200)
  const step = STEPS[player.index]
  const at = FORMS.indexOf(step.form)

  return (
    <figure className="flex flex-col gap-3" aria-label="Normalization animation">
      <ol className="flex flex-wrap items-center gap-1.5 text-sm" aria-label="Normal form">
        {FORMS.map((f, i) => (
          <li key={f} className="flex items-center gap-1.5">
            <span
              aria-current={i === at ? 'step' : undefined}
              className={`rounded-md px-2.5 py-1 font-mono font-semibold transition-colors ${i === at ? 'bg-ink text-on-ink' : i < at ? 'bg-keep/15 text-ink' : 'bg-paper-2 text-ink-3'}`}
            >
              {f}
            </span>
            {i < FORMS.length - 1 && <span aria-hidden="true" className="text-ink-3">→</span>}
          </li>
        ))}
        <li className="ml-auto text-xs text-ink-3">
          <span className="underline decoration-trace decoration-2 underline-offset-4">underlined</span> = key, <span className="rounded bg-mark/35 px-1">highlighted</span> = problem
        </li>
      </ol>

      <div key={step.form} className={`grid gap-3 rounded-xl border border-line bg-surface p-3 ${step.tables.length > 1 ? 'md:grid-cols-2' : ''}`}>
        {step.tables.map((t) => (
          <TableCard key={t.name + t.cols.length} t={t} mark={step.mark} />
        ))}
      </div>

      <p className="border-l-2 border-mark pl-3 text-[15px] leading-snug" aria-live="polite">{step.say}</p>
      <PlayerBar player={player} />
    </figure>
  )
}
