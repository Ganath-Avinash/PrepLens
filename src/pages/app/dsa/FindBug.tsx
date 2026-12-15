import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bug, Check, CircleX, Lock, Play } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { CodeLines } from '../../../components/CodeLines'
import { btn } from '../../../components/ui'
import { bugs } from '../../../data/bugs'
import { encodeCode } from '../../../lib/share'
import { usePlan } from '../../../lib/plans'
import { PlanNote } from '../../../components/PlanNote'

const KEY = 'ypb-bugs-solved'

function loadSolved(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]') as string[]
  } catch {
    return []
  }
}

type Phase = { kind: 'guessing'; picked: number | null } | { kind: 'checked'; picked: number; right: boolean }

export default function FindBug() {
  const [index, setIndex] = useState(0)
  const [phase, setPhase] = useState<Phase>({ kind: 'guessing', picked: null })
  const [solved, setSolved] = useState<string[]>(loadSolved)
  const { plan, limits } = usePlan()
  const bug = bugs[index]
  const locked = index >= limits.bugs
  const checked = phase.kind === 'checked'

  function go(i: number) {
    setIndex(i)
    setPhase({ kind: 'guessing', picked: null })
  }

  function check() {
    if (phase.kind !== 'guessing' || phase.picked === null) return
    const right = bug.lines.includes(phase.picked)
    setPhase({ kind: 'checked', picked: phase.picked, right })
    if (right && !solved.includes(bug.id)) {
      const next = [...solved, bug.id]
      setSolved(next)
      localStorage.setItem(KEY, JSON.stringify(next))
    }
  }

  const picked = phase.picked
  return (
    <>
      <PageHeader
        title="Find the bug"
        description="Each program below is broken. Click the line you think is wrong, then watch it run to see why."
        actions={<p className="text-sm text-ink-2" aria-live="polite">{solved.length} of {bugs.length} found</p>}
      />
      <div className="grid gap-6 px-5 py-6 sm:px-8 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <nav aria-label="Programs" className="flex gap-2 overflow-x-auto lg:flex-col lg:self-start lg:overflow-visible">
          {bugs.map((b, i) => (
            <button
              key={b.id}
              type="button"
              onClick={() => go(i)}
              aria-current={i === index ? 'true' : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[15px] transition-colors lg:shrink ${
                i === index ? 'border-trace bg-trace/10 font-semibold text-ink' : 'border-line bg-surface text-ink-2 hover:border-ink-3 hover:text-ink'
              }`}
            >
              {i >= limits.bugs ? <Lock className="size-4 shrink-0 text-ink-3" aria-label="Locked" /> : solved.includes(b.id) ? <Check className="size-4 shrink-0 text-keep" aria-label="Found" /> : <Bug className="size-4 shrink-0 text-ink-3" aria-hidden="true" />}
              <span>{i + 1}. {b.title}</span>
            </button>
          ))}
        </nav>

        {locked ? (
          <section aria-label={bug.title} className="flex min-w-0 flex-col gap-4">
            <PlanNote plan={plan}>{`This program is not in your plan. The ${plan === 'guest' ? 'Guest' : 'current'} plan includes the first ${limits.bugs}.`}</PlanNote>
          </section>
        ) : (
        <section aria-label={bug.title} className="flex min-w-0 flex-col gap-4">
          <div className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="text-lg font-semibold">{bug.title}</h2>
            <p className="mt-1 text-ink-2">{bug.symptom}</p>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line">
            <p className="bg-code-bg px-4 py-2 text-[13px] text-code-dim">
              {checked ? 'The bug is highlighted in yellow.' : 'Click the line you think is wrong.'}
            </p>
            <CodeLines
              code={bug.code}
              activeLine={checked ? bug.lines[0] : picked ?? undefined}
              onLineClick={checked ? undefined : (n) => setPhase({ kind: 'guessing', picked: n })}
            />
          </div>

          {!checked && (
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className={btn.primary} disabled={picked === null} onClick={check}>
                Check line {picked ?? ''}
              </button>
              {picked === null && <span className="text-sm text-ink-3">Pick a line first.</span>}
            </div>
          )}

          {phase.kind === 'checked' && (
            <div role="status" className={`rounded-2xl border p-5 ${phase.right ? 'border-keep/50 bg-keep/10' : 'border-drop/50 bg-drop/10'}`}>
              <p className="flex items-center gap-2 font-semibold">
                {phase.right ? <Check className="size-5 text-keep" aria-hidden="true" /> : <CircleX className="size-5 text-drop" aria-hidden="true" />}
                {phase.right ? 'Yes, that is the bug.' : `Not quite. Line ${phase.picked} is fine; the bug is on line ${bug.lines[0]}.`}
              </p>
              <p className="mt-2 leading-relaxed text-ink-2">{bug.why}</p>
              <p className="mt-3 text-sm text-ink-3">Fix</p>
              <code className="mt-1 block rounded-lg bg-code-bg px-3 py-2 font-mono text-[13px] text-code-ink">{bug.fix}</code>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link to={`/app/dsa/playground?code=${encodeCode(bug.code)}`} className={btn.outline}>
                  <Play className="size-4" aria-hidden="true" /> Watch it run
                </Link>
                {index < bugs.length - 1 ? (
                  <button type="button" className={btn.primary} onClick={() => go(index + 1)}>Next bug</button>
                ) : (
                  <button type="button" className={btn.primary} onClick={() => go(0)}>Start again</button>
                )}
                {!phase.right && <button type="button" className={btn.ghost} onClick={() => setPhase({ kind: 'guessing', picked: null })}>Try again</button>}
              </div>
            </div>
          )}
        </section>
        )}
      </div>
    </>
  )
}
