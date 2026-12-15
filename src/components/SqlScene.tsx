import { useEffect, useState } from 'react'
import { PlayerBar } from '../engine/player/PlayerBar'
import { usePlayer } from '../engine/player/usePlayer'
import { freshDb } from '../engine/sql/db'
import { runQuery } from '../engine/sql/stages'
import { StageTable } from './StageTable'
import { CodeLines } from './CodeLines'
import type { SqlStage, SqlStageName } from '../types/trace'

export interface SqlSceneStep {
  sql: string
  say: string
  /** Which stage of the statement to show: a stage name, or its position (negative counts from the end). Defaults to the last one. */
  show?: SqlStageName | number
}

/**
 * An authored lesson animation that runs on the real SQL engine: each step is one statement,
 * run on the same database as the steps before it, so the table carries its changes forward.
 */
export function SqlScene({ seed, steps, title }: { seed: string; steps: SqlSceneStep[]; title: string }) {
  const [results, setResults] = useState<(SqlStage | string)[] | null>(null)
  const player = usePlayer(steps.length)

  useEffect(() => {
    let live = true
    ;(async () => {
      const db = await freshDb(seed)
      const out = steps.map((s) => {
        const run = runQuery(db, s.sql)
        if (run.error) return run.error
        const at = typeof s.show === 'number' ? run.stages.at(s.show) : s.show ? run.stages.find((st) => st.name === s.show) : undefined
        return at ?? run.stages[run.stages.length - 1]
      })
      db.close()
      if (live) setResults(out)
    })()
    return () => {
      live = false
    }
  }, [seed, steps])

  const step = steps[player.index]
  const res = results?.[player.index]

  return (
    <figure className="flex flex-col gap-3" aria-label={title}>
      <div className="grid gap-3 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div className="overflow-hidden rounded-xl border border-line">
          <CodeLines code={step.sql} lang="sql" />
        </div>
        <div className="min-w-0 rounded-xl border border-line bg-surface p-3">
          {!results ? (
            <p className="py-6 text-center text-sm text-ink-3">Loading the table…</p>
          ) : typeof res === 'string' ? (
            <p className="text-sm text-drop">{res}</p>
          ) : (
            res && <StageTable stage={res} />
          )}
        </div>
      </div>
      <p className="border-l-2 border-mark pl-3 text-[15px] leading-snug" aria-live="polite">{step.say}</p>
      <PlayerBar player={player} />
    </figure>
  )
}
