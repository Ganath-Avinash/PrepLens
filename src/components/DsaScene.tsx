import { useState } from 'react'
import { PlayerBar } from '../engine/player/PlayerBar'
import { usePlayer } from '../engine/player/usePlayer'
import { CodeLines } from './CodeLines'

/*
  Authored DSA lesson animations. Each scene is a Python program plus a list of frames
  produced by simulating that program in TypeScript, so a lesson opens instantly
  without loading Python. The same program can then be stepped for real in the playground.
*/

export interface SceneBox {
  name: string
  items: (string | number)[]
  /** Labels under cells, by index (e.g. i, j, top, front). */
  tags?: Record<number, string>
  /** Cells being compared or touched right now. */
  active?: number[]
  /** Cells that are finished (sorted, visited...). */
  done?: number[]
  /** Cells that are out of play. */
  dim?: number[]
  /** 'stack' draws the list bottom-up with the top at the top. */
  layout?: 'row' | 'stack'
}

export interface SceneFrame {
  line: number
  say: string
  boxes?: SceneBox[]
  vars?: [string, string][]
  /** Call stack, outermost first. The last entry is running. */
  calls?: string[]
  graph?: { current?: string; visited?: string[]; frontier?: string[]; edge?: [string, string] }
  buckets?: { slots: string[][]; active?: number; hit?: string }
  dict?: { entries: [string, string][]; active?: string }
  out?: string
}

export interface SceneGraph {
  nodes: { id: string; x: number; y: number }[]
  edges: [string, string][]
}

export interface Scene {
  id: string
  label: string
  file: string
  code: string
  frames: SceneFrame[]
  graph?: SceneGraph
}

/** One or more scenes; with more than one, tabs pick between them. */
export function DsaScene({ scenes }: { scenes: Scene[] }) {
  const [pick, setPick] = useState(0)
  const scene = scenes[Math.min(pick, scenes.length - 1)]
  return (
    <div className="flex flex-col gap-3">
      {scenes.length > 1 && (
        <div role="tablist" aria-label="Pick an example" className="inline-flex flex-wrap gap-1 self-start rounded-lg border border-line bg-surface p-1">
          {scenes.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === pick}
              onClick={() => setPick(i)}
              className={`rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors ${i === pick ? 'bg-ink text-on-ink' : 'text-ink-2 hover:text-ink'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}
      <ScenePlayer key={scene.id} scene={scene} />
    </div>
  )
}

function ScenePlayer({ scene }: { scene: Scene }) {
  const player = usePlayer(scene.frames.length, 1400)
  const f = scene.frames[player.index]
  return (
    <figure className="flex flex-col gap-3" aria-label={scene.label}>
      <div className="overflow-hidden rounded-xl border border-line bg-surface">
        <div className="border-b border-line px-4 py-2 font-mono text-[13px] text-ink-3">{scene.file}</div>
        <div className="grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
          <CodeLines code={scene.code} activeLine={f.line} className="h-full" />
          <div className="flex min-w-0 flex-col gap-4 p-4">
            {scene.graph && f.graph && <GraphView graph={scene.graph} state={f.graph} />}
            {f.boxes?.map((b) => <BoxRow key={b.name} box={b} />)}
            {f.dict && <DictView dict={f.dict} />}
            {f.buckets && <BucketView buckets={f.buckets} />}
            {f.calls && <CallStack calls={f.calls} />}
            {f.vars && f.vars.length > 0 && (
              <dl className="flex flex-wrap gap-1.5 font-mono text-[13px]">
                {f.vars.map(([k, v]) => (
                  <div key={k} className="min-w-16 rounded-md bg-paper px-2 py-1">
                    <dt className="text-ink-3">{k}</dt>
                    <dd className="font-semibold text-ink tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
            )}
            {f.out !== undefined && (
              <p className="rounded-md bg-code-bg px-3 py-2 font-mono text-[13px] text-code-ink">
                <span className="text-code-dim">output: </span>
                {f.out}
              </p>
            )}
          </div>
        </div>
      </div>
      <p className="min-h-[2.6em] border-l-2 border-mark pl-3 text-[15px] leading-snug" aria-live="polite">{f.say}</p>
      <PlayerBar player={player} />
    </figure>
  )
}

function cellClass(box: SceneBox, i: number) {
  if (box.active?.includes(i)) return 'border-ink bg-mark text-mark-ink'
  if (box.done?.includes(i)) return 'border-keep bg-keep text-white'
  if (box.dim?.includes(i)) return 'border-dashed border-line text-ink-3/60'
  return 'border-line bg-paper text-ink'
}

function BoxRow({ box }: { box: SceneBox }) {
  if (box.layout === 'stack') {
    const top = box.items.length - 1
    return (
      <div>
        <p className="mb-1.5 font-mono text-[13px] text-ink-3">{box.name}</p>
        <ol className="flex w-28 flex-col-reverse gap-1 rounded-b-lg border-x-2 border-b-2 border-ink-3/50 p-1.5" aria-label={`${box.name}, top first`}>
          {box.items.length === 0 && <li className="py-2 text-center text-[12px] text-ink-3">empty</li>}
          {box.items.map((it, i) => (
            <li key={i} className={`flex h-9 items-center justify-between rounded-md border-2 px-2 font-mono text-[14px] font-semibold transition-colors ${cellClass(box, i)}`}>
              <span>{it}</span>
              {i === top && <span className="text-[10px] font-normal opacity-80">top</span>}
            </li>
          ))}
        </ol>
      </div>
    )
  }
  return (
    <div className="overflow-x-auto pb-1">
      <p className="mb-1.5 font-mono text-[13px] text-ink-3">{box.name}</p>
      {box.items.length === 0 && <p className="text-[13px] text-ink-3">[] empty</p>}
      <ol className="flex gap-1">
        {box.items.map((it, i) => (
          <li key={i} className="flex min-w-10 shrink-0 flex-col items-center gap-0.5">
            <span className={`grid h-10 w-full place-items-center rounded-md border-2 px-1.5 font-mono text-[14px] font-semibold transition-colors duration-300 ${cellClass(box, i)}`}>{it}</span>
            <span className="font-mono text-[10px] text-ink-3">{i}</span>
            <span className="h-4 font-mono text-[11px] leading-4 text-ink-2">{box.tags?.[i] ?? ''}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function CallStack({ calls }: { calls: string[] }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[13px] text-ink-3">call stack (newest on top)</p>
      <ol className="flex flex-col-reverse gap-1">
        {calls.map((c, i) => (
          <li
            key={i}
            className={`rounded-md border px-2.5 py-1.5 font-mono text-[13px] transition-colors ${i === calls.length - 1 ? 'border-ink bg-mark text-mark-ink' : 'border-line bg-paper text-ink-2'}`}
          >
            {c}
          </li>
        ))}
      </ol>
    </div>
  )
}

function DictView({ dict }: { dict: NonNullable<SceneFrame['dict']> }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[13px] text-ink-3">counts</p>
      {dict.entries.length === 0 ? (
        <p className="text-[13px] text-ink-3">{'{}'} empty</p>
      ) : (
        <table className="w-full max-w-64 border-collapse font-mono text-[13px]">
          <thead>
            <tr className="text-left text-ink-3">
              <th className="px-2 py-1 font-normal">key</th>
              <th className="px-2 py-1 font-normal">value</th>
            </tr>
          </thead>
          <tbody>
            {dict.entries.map(([k, v]) => (
              <tr key={k} className={`border-t border-line transition-colors ${k === dict.active ? 'bg-mark text-mark-ink' : ''}`}>
                <td className="px-2 py-1">{k}</td>
                <td className="px-2 py-1 font-semibold">{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

function BucketView({ buckets }: { buckets: NonNullable<SceneFrame['buckets']> }) {
  return (
    <div>
      <p className="mb-1.5 font-mono text-[13px] text-ink-3">buckets</p>
      <ol className="flex flex-col gap-1">
        {buckets.slots.map((slot, i) => (
          <li key={i} className={`flex items-center gap-2 rounded-md border px-2 py-1 font-mono text-[13px] transition-colors ${i === buckets.active ? 'border-ink bg-mark/25' : 'border-line'}`}>
            <span className="w-4 text-ink-3">{i}</span>
            {slot.length === 0 ? (
              <span className="text-ink-3">[]</span>
            ) : (
              slot.map((pair) => (
                <span key={pair} className={`rounded px-1.5 py-0.5 ${i === buckets.active && pair.startsWith(`${buckets.hit}:`) ? 'bg-keep text-white' : 'bg-paper-2 text-ink'}`}>
                  {pair}
                </span>
              ))
            )}
          </li>
        ))}
      </ol>
    </div>
  )
}

function GraphView({ graph, state }: { graph: SceneGraph; state: NonNullable<SceneFrame['graph']> }) {
  const at = Object.fromEntries(graph.nodes.map((n) => [n.id, n]))
  const isEdge = (a: string, b: string) => !!state.edge && ((state.edge[0] === a && state.edge[1] === b) || (state.edge[0] === b && state.edge[1] === a))
  return (
    <svg viewBox="0 0 320 190" className="w-full max-w-[22rem]" role="img" aria-label="Graph: visited nodes are green, the current node is yellow">
      {graph.edges.map(([a, b]) => (
        <line
          key={a + b}
          x1={at[a].x}
          y1={at[a].y}
          x2={at[b].x}
          y2={at[b].y}
          stroke={isEdge(a, b) ? 'var(--trace)' : 'var(--line)'}
          strokeWidth={isEdge(a, b) ? 4 : 2.5}
        />
      ))}
      {graph.nodes.map((n) => {
        const cur = state.current === n.id
        const seen = state.visited?.includes(n.id)
        const waiting = state.frontier?.includes(n.id)
        const fill = cur ? 'var(--mark)' : seen ? 'var(--keep)' : 'var(--surface)'
        const text = cur ? 'var(--mark-ink)' : seen ? '#fff' : 'var(--ink)'
        return (
          <g key={n.id}>
            <circle cx={n.x} cy={n.y} r={18} fill={fill} stroke={waiting ? 'var(--trace)' : cur ? 'var(--ink)' : 'var(--ink-3)'} strokeWidth={waiting || cur ? 3.5 : 2} strokeDasharray={waiting && !seen ? '5 3' : undefined} />
            <text x={n.x} y={n.y + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={text} fontFamily="var(--font-mono, monospace)">
              {n.id}
            </text>
          </g>
        )
      })}
    </svg>
  )
}
