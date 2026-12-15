import type { TraceStep } from '../types/trace'

// Variable names that usually mean "a position in the list".
const POINTER = /^(i|j|k|lo|hi|low|high|mid|left|right|l|r|start|end|idx|index|pos|cur|curr|pivot|min_idx|max_idx|p|q)$/

/**
 * Draws every list held by a variable in the running frame as a row of boxes.
 * Integer variables that look like positions (lo, hi, mid, i, j...) are tagged under the box they point at,
 * boxes they point at are filled, and boxes whose value just changed are outlined in yellow.
 */
export function ArrayView({ step, prev }: { step: TraceStep; prev?: TraceStep }) {
  const frame = step.stack[step.stack.length - 1]
  if (!frame) return null

  const lists = Object.entries(frame.locals).flatMap(([name, v]) => {
    if (v.kind !== 'ref') return []
    const o = step.heap[v.id]
    return o && o.type === 'list' && o.items.length > 0 && o.items.length <= 24 && o.items.every((x) => x.kind === 'prim') ? [{ name, id: v.id, items: o.items }] : []
  })
  if (!lists.length) return null

  const pointers = Object.entries(frame.locals).flatMap(([name, v]) => (v.kind === 'prim' && v.type === 'int' && POINTER.test(name) ? [{ name, at: Number(v.repr) }] : []))
  const prevFrame = prev?.stack[prev.stack.length - 1]

  return (
    <section aria-label="Lists" className="rounded-2xl border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold">Lists</h2>
      <div className="flex flex-col gap-5 p-4">
        {lists.map((l) => {
          const before = prevFrame?.locals[l.name]
          const beforeItems = before?.kind === 'ref' && prev ? (prev.heap[before.id] as { items?: { repr?: string }[] } | undefined)?.items : undefined
          return (
            <div key={l.name} className="overflow-x-auto pb-1">
              <p className="mb-2 font-mono text-[13px] text-ink-3">{l.name}</p>
              <ol className="flex gap-1.5">
                {l.items.map((it, i) => {
                  const here = pointers.filter((p) => p.at === i)
                  const changed = beforeItems && beforeItems[i] && beforeItems[i].repr !== (it.kind === 'prim' ? it.repr : '')
                  return (
                    <li key={i} className="flex w-11 shrink-0 flex-col items-center gap-1">
                      <span
                        className={`grid h-11 w-full place-items-center rounded-md border-2 font-mono text-[14px] font-semibold transition-colors ${
                          here.length ? 'border-keep bg-keep text-white' : changed ? 'border-mark bg-mark/25 text-ink' : 'border-line bg-paper-2 text-ink-2'
                        }`}
                      >
                        {it.kind === 'prim' ? it.repr : ''}
                      </span>
                      <span className="font-mono text-[10px] text-ink-3">{i}</span>
                      <span className="flex min-h-8 flex-col items-center font-mono text-[11px] leading-4 text-ink-2">
                        {here.map((p) => (
                          <span key={p.name}>{p.name}</span>
                        ))}
                      </span>
                    </li>
                  )
                })}
              </ol>
            </div>
          )
        })}
      </div>
    </section>
  )
}
