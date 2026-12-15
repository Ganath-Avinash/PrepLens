import { useState } from 'react'
import { PlayerBar } from '../engine/player/PlayerBar'
import { usePlayer } from '../engine/player/usePlayer'
import { CodeLines } from './CodeLines'

type Tone = 'plain' | 'warn' | 'bad' | 'good'
interface Step { line: number | null; a: number; b: number; tone: Tone; say: string }
interface Scenario { id: string; label: string; script: string; steps: Step[] }

const TX_SCRIPT = `BEGIN;
UPDATE accounts SET balance = balance - 100 WHERE name = 'A';
UPDATE accounts SET balance = balance + 100 WHERE name = 'B';
COMMIT;`

const START: Step = { line: null, a: 500, b: 300, tone: 'plain', say: 'A has 500 and B has 300, so the total is 800. We want to move 100 from A to B.' }

const SCENARIOS: Scenario[] = [
  {
    id: 'commit',
    label: 'Transaction succeeds',
    script: TX_SCRIPT,
    steps: [
      START,
      { line: 1, a: 500, b: 300, tone: 'plain', say: 'BEGIN starts a transaction. The statements that follow are treated as one unit.' },
      { line: 2, a: 400, b: 300, tone: 'warn', say: 'The 100 has left A but has not reached B, so the total is 700 for a moment. Other users cannot see this half-done state. That is Isolation.' },
      { line: 3, a: 400, b: 400, tone: 'plain', say: 'Now B has received it. A has 400 and B has 400.' },
      { line: 4, a: 400, b: 400, tone: 'good', say: 'COMMIT saves both changes together and they survive a power cut (Durability). The total is 800 again, so the rules still hold (Consistency).' },
    ],
  },
  {
    id: 'crash-tx',
    label: 'Crash inside a transaction',
    script: TX_SCRIPT,
    steps: [
      START,
      { line: 1, a: 500, b: 300, tone: 'plain', say: 'BEGIN starts a transaction.' },
      { line: 2, a: 400, b: 300, tone: 'warn', say: 'The 100 has left A. B has not received it yet.' },
      { line: null, a: 400, b: 300, tone: 'bad', say: 'The server crashes before the second UPDATE runs.' },
      { line: null, a: 500, b: 300, tone: 'good', say: 'On restart, the database sees a transaction that never committed and undoes it. A is back to 500. All of it happens or none of it does. That is Atomicity.' },
    ],
  },
  {
    id: 'crash-plain',
    label: 'Crash without a transaction',
    script: `UPDATE accounts SET balance = balance - 100 WHERE name = 'A';\nUPDATE accounts SET balance = balance + 100 WHERE name = 'B';`,
    steps: [
      START,
      { line: 1, a: 400, b: 300, tone: 'warn', say: 'There is no BEGIN, so each statement is saved on its own the moment it runs. A now has 400.' },
      { line: null, a: 400, b: 300, tone: 'bad', say: 'The server crashes before the second statement.' },
      { line: null, a: 400, b: 300, tone: 'bad', say: 'After the restart, A lost 100 and B never got it. The total is 700, so 100 has vanished. This is exactly what transactions prevent.' },
    ],
  },
]

const TONE: Record<Tone, string> = {
  plain: 'border-line',
  warn: 'border-mark',
  bad: 'border-drop bg-drop/8',
  good: 'border-keep bg-keep/8',
}

export function BankScene() {
  const [sid, setSid] = useState(SCENARIOS[0].id)
  const sc = SCENARIOS.find((s) => s.id === sid)!
  const player = usePlayer(sc.steps.length, 2200)
  const step = sc.steps[player.index]
  const total = step.a + step.b

  return (
    <figure className="flex flex-col gap-3" aria-label="Bank transfer animation">
      <div role="radiogroup" aria-label="Scenario" className="flex flex-wrap gap-1 self-start rounded-lg border border-line bg-surface p-1">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="radio"
            aria-checked={s.id === sid}
            onClick={() => {
              setSid(s.id)
              player.reset()
            }}
            className={`rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${s.id === sid ? 'bg-ink text-on-ink' : 'text-ink-2 hover:text-ink'}`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="overflow-hidden rounded-xl border border-line">
          <CodeLines code={sc.script} lang="sql" activeLine={step.line ?? undefined} />
        </div>
        <div className={`flex flex-col justify-center gap-3 rounded-xl border-2 p-4 transition-colors ${TONE[step.tone]}`}>
          <div className="grid grid-cols-2 gap-3 text-center">
            {[['A', step.a], ['B', step.b]].map(([n, v]) => (
              <div key={n} className="rounded-lg bg-surface px-3 py-3">
                <p className="text-sm text-ink-3">Account {n}</p>
                <p key={String(v)} className="font-mono text-3xl font-bold tabular-nums">{v}</p>
              </div>
            ))}
          </div>
          <p className={`text-center text-sm font-medium ${total === 800 ? 'text-keep' : 'text-drop'}`}>
            Total: <span className="font-mono tabular-nums">{total}</span> {total === 800 ? '(correct)' : '(money is missing or in flight)'}
          </p>
        </div>
      </div>

      <p className="border-l-2 border-mark pl-3 text-[15px] leading-snug" aria-live="polite">{step.say}</p>
      <PlayerBar player={player} />
    </figure>
  )
}
