import { useMemo, useState } from 'react'
import { PlayerBar } from '../../engine/player/PlayerBar'
import { usePlayer } from '../../engine/player/usePlayer'
import { CodeLines } from '../CodeLines'

const NAMES = ['Riya', 'Arjun', 'Meera', 'Kabir', 'Ananya', 'Dev', 'Isha', 'Rohan', 'Sana', 'Tara', 'Neel', 'Zoya', 'Bhavya', 'Omar', 'Pooja', 'Yash']
const ROWS = NAMES.map((name, i) => ({ id: i + 1, name }))
const INDEX = [...ROWS].sort((a, b) => a.name.localeCompare(b.name))
const TARGET = 'Tara'

type Mode = 'scan' | 'index'

interface Step {
  /** Table row being looked at, and rows already checked. */
  row: number | null
  checked: number
  /** Index entry being compared, and the lo..hi window still in play. */
  entry: number | null
  lo: number
  hi: number
  found: boolean
  comparisons: number
  say: string
}

function scanSteps(): Step[] {
  const base = { entry: null, lo: 0, hi: -1 }
  const steps: Step[] = [{ ...base, row: null, checked: 0, found: false, comparisons: 0, say: `There is no index on name, so the database has no idea where ${TARGET} is. It must read the table row by row.` }]
  let foundAt = -1
  ROWS.forEach((r, i) => {
    const hit = r.name === TARGET
    if (hit) foundAt = i
    steps.push({
      ...base,
      row: i,
      checked: i + 1,
      found: foundAt >= 0,
      comparisons: i + 1,
      say: hit
        ? `Row ${i + 1}: found ${TARGET}! But another ${TARGET} could be further down, so the scan has to keep going.`
        : `Row ${i + 1}: ${r.name} is not ${TARGET}.${foundAt >= 0 ? ' Still checking the rest.' : ''}`,
    })
  })
  steps.push({ ...base, row: foundAt, checked: ROWS.length, found: true, comparisons: ROWS.length, say: `Full table scan: ${ROWS.length} comparisons for ${ROWS.length} rows. With a million rows it would be a million.` })
  return steps
}

function indexSteps(): Step[] {
  const steps: Step[] = [{ row: null, checked: 0, entry: null, lo: 0, hi: INDEX.length - 1, found: false, comparisons: 0, say: `The index is a sorted copy of the name column, and each entry points back to its row. Search it like binary search: look in the middle and throw half away.` }]
  let lo = 0
  let hi = INDEX.length - 1
  let n = 0
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    n++
    const name = INDEX[mid].name
    if (name === TARGET) {
      steps.push({ row: null, checked: 0, entry: mid, lo, hi, found: false, comparisons: n, say: `Middle of ${hi - lo + 1} entries: ${name}. Found it after ${n} comparisons.` })
      steps.push({ row: INDEX[mid].id - 1, checked: 0, entry: mid, lo: mid, hi: mid, found: true, comparisons: n, say: `Follow the pointer straight to row ${INDEX[mid].id}. ${n} comparisons instead of ${ROWS.length}. With a million rows it would be about 20.` })
      break
    }
    const right = name.localeCompare(TARGET) < 0
    steps.push({
      row: null,
      checked: 0,
      entry: mid,
      lo,
      hi,
      found: false,
      comparisons: n,
      say: `Middle of ${hi - lo + 1} entries: ${name}. ${TARGET} comes ${right ? 'after' : 'before'} it alphabetically, so the ${right ? 'top' : 'bottom'} half is thrown away.`,
    })
    if (right) lo = mid + 1
    else hi = mid - 1
  }
  return steps
}

const SQL: Record<Mode, string> = {
  scan: `SELECT * FROM students
WHERE name = '${TARGET}';
-- plan: SCAN students`,
  index: `CREATE INDEX idx_name ON students(name);

SELECT * FROM students
WHERE name = '${TARGET}';
-- plan: SEARCH students USING INDEX idx_name (name=?)`,
}

/** A full table scan next to an index lookup for the same row, with a comparison counter. */
export function IndexScene() {
  const [mode, setMode] = useState<Mode>('scan')
  const steps = useMemo(() => (mode === 'scan' ? scanSteps() : indexSteps()), [mode])
  const player = usePlayer(steps.length, mode === 'scan' ? 900 : 2200)
  const step = steps[player.index]

  const rowTone = (i: number) => {
    if (i === step.row) return step.found && ROWS[i].name === TARGET ? 'bg-keep/25 text-ink font-semibold' : 'bg-mark text-mark-ink'
    if (mode === 'scan' && i < step.checked) return ROWS[i].name === TARGET ? 'bg-keep/15 text-ink' : 'text-ink-3'
    return 'text-ink'
  }
  const entryTone = (i: number) => {
    if (i === step.entry) return step.found || INDEX[i].name === TARGET ? 'bg-keep/25 text-ink font-semibold' : 'bg-mark text-mark-ink'
    if (step.comparisons > 0 && (i < step.lo || i > step.hi)) return 'text-ink-3 line-through decoration-ink-3/50'
    return 'text-ink'
  }

  return (
    <figure className="flex flex-col gap-3" aria-label="Index lookup animation">
      <div role="radiogroup" aria-label="Lookup" className="flex flex-wrap gap-1 self-start rounded-lg border border-line bg-surface p-1">
        {([['scan', 'Without an index'], ['index', 'With an index']] as const).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={mode === id}
            onClick={() => {
              setMode(id)
              player.reset()
            }}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${mode === id ? 'bg-ink text-on-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto]">
        <div className="overflow-hidden rounded-xl border border-line">
          <CodeLines code={SQL[mode]} lang="sql" />
        </div>
        <div className="flex flex-col items-center justify-center rounded-xl border border-line bg-surface px-6 py-3 text-center">
          <p className="text-sm text-ink-3">Comparisons</p>
          <p className={`font-mono text-4xl font-bold tabular-nums ${step.found ? 'text-keep' : ''}`}>{step.comparisons}</p>
        </div>
      </div>

      <div className={`grid gap-3 rounded-xl border border-line bg-surface p-3 ${mode === 'index' ? 'sm:grid-cols-2' : ''}`}>
        {mode === 'index' && (
          <div className="min-w-0">
            <p className="mb-1.5 font-mono text-[13px] font-semibold">idx_name (sorted)</p>
            <ol className="grid grid-flow-col grid-cols-2 grid-rows-8 gap-1 font-mono text-[13px]">
              {INDEX.map((e, i) => (
                <li key={e.name} className={`flex justify-between rounded px-2 py-1 transition-colors duration-300 ${entryTone(i)}`}>
                  <span>{e.name}</span>
                  <span className="text-ink-3" aria-label={`points to row ${e.id}`}>→{e.id}</span>
                </li>
              ))}
            </ol>
          </div>
        )}
        <div className="min-w-0">
          <p className="mb-1.5 font-mono text-[13px] font-semibold">students (stored order)</p>
          <ol className={`grid gap-1 font-mono text-[13px] ${mode === 'index' ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-4'}`}>
            {ROWS.map((r, i) => (
              <li key={r.id} className={`flex justify-between rounded px-2 py-1 transition-colors duration-300 ${rowTone(i)}`}>
                <span className="text-ink-3">{r.id}</span>
                <span>{r.name}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>

      <p className="border-l-2 border-mark pl-3 text-[15px] leading-snug" aria-live="polite">{step.say}</p>
      <PlayerBar player={player} />
    </figure>
  )
}
