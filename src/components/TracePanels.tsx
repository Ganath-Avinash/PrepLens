import type { ReactNode } from 'react'
import type { HeapObject, PyValue, TraceStep } from '../types/trace'
import { changedVars, valueText } from '../engine/python/narrate'

function Panel({ title, children, className = '' }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={`flex min-w-0 flex-col rounded-2xl border border-line bg-surface ${className}`}>
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold">{title}</h2>
      <div className="min-h-0 flex-1 p-3">{children}</div>
    </section>
  )
}

/** One value: plain text for numbers and strings, a pointer chip for objects. */
function Cell({ v, heap }: { v: PyValue; heap: Record<number, HeapObject> }) {
  if (v.kind === 'prim') {
    return <span className={v.type === 'str' ? 'text-keep' : v.type === 'None' ? 'italic text-ink-3' : ''}>{v.repr}</span>
  }
  const o = heap[v.id]
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-trace/40 bg-trace/10 px-1.5 py-0.5 text-[12px] text-trace" title={valueText(v, heap)}>
      <span aria-hidden="true">→</span>#{v.id} {o ? (o.type === 'instance' ? o.className : o.type === 'function' ? o.name : o.type) : ''}
    </span>
  )
}

export function FramesPanel({ step, prev }: { step: TraceStep; prev?: TraceStep }) {
  const changed = new Set(changedVars(prev, step))
  const frames = [...step.stack].reverse() // innermost first: the one running now is on top
  return (
    <Panel title="Frames">
      <ol className="flex flex-col gap-2 font-mono text-[13px]">
        {frames.map((f, i) => {
          const running = i === 0
          const entries = Object.entries(f.locals)
          return (
            <li key={`${f.name}-${frames.length - i}`} className={`overflow-hidden rounded-lg border ${running ? 'border-ink' : 'border-line'}`}>
              <p className={`flex justify-between px-3 py-1.5 font-sans text-[13px] font-medium ${running ? 'bg-mark text-mark-ink' : 'bg-paper-2 text-ink-2'}`}>
                <span>{f.name === '<module>' ? 'Global frame' : `${f.name}()`}</span>
                <span className="tabular-nums opacity-70">line {f.line}</span>
              </p>
              {entries.length ? (
                <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-0.5 px-3 py-2">
                  {entries.map(([k, v]) => (
                    <div key={k} className={`contents ${running && changed.has(k) ? '[&>*]:bg-mark/30' : ''}`}>
                      <dt className="text-ink-3">{k}</dt>
                      <dd className="min-w-0 break-words text-ink">
                        <Cell v={v} heap={step.heap} />
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : (
                <p className="px-3 py-2 font-sans text-sm text-ink-3">No variables yet.</p>
              )}
            </li>
          )
        })}
      </ol>
    </Panel>
  )
}

export function ObjectsPanel({ step }: { step: TraceStep }) {
  const objs = Object.values(step.heap).filter((o): o is HeapObject => !!o && o.type !== 'function')
  return (
    <Panel title="Objects">
      {objs.length ? (
        <ul className="grid gap-3 font-mono text-[13px] sm:grid-cols-2">
          {objs.map((o) => (
            <li key={o.id} className="rounded-lg border border-line p-2.5">
              <p className="mb-2 font-sans text-xs text-ink-3">
                #{o.id} {o.type === 'instance' ? o.className : o.type}
              </p>
              {(o.type === 'list' || o.type === 'tuple' || o.type === 'set') && (
                <ol className="flex flex-wrap gap-1">
                  {o.items.map((x, i) => (
                    <li key={i} className="min-w-9 rounded border border-line bg-paper px-2 py-1 text-center">
                      {o.type !== 'set' && <span className="block text-[10px] leading-none text-ink-3">{i}</span>}
                      <Cell v={x} heap={step.heap} />
                    </li>
                  ))}
                  {!o.items.length && <li className="font-sans text-sm text-ink-3">empty</li>}
                </ol>
              )}
              {o.type === 'dict' && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                  {o.entries.map(([k, x], i) => (
                    <div key={i} className="contents">
                      <dt><Cell v={k} heap={step.heap} /></dt>
                      <dd><Cell v={x} heap={step.heap} /></dd>
                    </div>
                  ))}
                  {!o.entries.length && <p className="col-span-2 font-sans text-sm text-ink-3">empty</p>}
                </dl>
              )}
              {o.type === 'instance' && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5">
                  {Object.entries(o.attrs).map(([k, x]) => (
                    <div key={k} className="contents">
                      <dt className="text-ink-3">{k}</dt>
                      <dd><Cell v={x} heap={step.heap} /></dd>
                    </div>
                  ))}
                </dl>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="py-3 text-center text-sm text-ink-3">No lists, dicts or objects yet. They appear here when your code creates them.</p>
      )}
    </Panel>
  )
}

export function OutputPanel({ step }: { step: TraceStep }) {
  return (
    <Panel title="Output">
      {step.stdout ? (
        <pre className="max-h-40 overflow-auto whitespace-pre-wrap font-mono text-[13px] text-ink">{step.stdout}</pre>
      ) : (
        <p className="py-2 text-center text-sm text-ink-3">Nothing printed yet.</p>
      )}
    </Panel>
  )
}
