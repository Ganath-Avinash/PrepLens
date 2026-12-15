/*
  Draws linked lists and binary trees from the objects in a trace step.

  Detection is by shape, not by name: a class whose instances point at other
  instances of the same class is a linked structure. Two pointer attributes
  (left/right style) make it a tree, one makes it a list. The value shown in a
  node is its first number or string attribute (val, data, key, ...).
*/
import type { HeapObject, PyValue, TraceStep } from '../types/trace'

type Inst = Extract<HeapObject, { type: 'instance' }>

const isInst = (o: HeapObject | null | undefined): o is Inst => !!o && o.type === 'instance'

/** Attributes of a class that act as pointers: every value is None or a same-class ref, and the name looks like one or one is already set. */
function linkAttrs(cls: string, heap: Record<number, HeapObject>): string[] {
  const insts = Object.values(heap).filter((o): o is Inst => isInst(o) && o.className === cls)
  const names = new Set(insts.flatMap((o) => Object.keys(o.attrs)))
  return [...names].filter((k) => {
    const vals = insts.map((o) => o.attrs[k]).filter(Boolean)
    const ok = vals.every((v) => (v.kind === 'prim' && v.type === 'None') || (v.kind === 'ref' && isInst(heap[v.id]) && (heap[v.id] as Inst).className === cls))
    const set = vals.some((v) => v.kind === 'ref')
    return ok && (set || /^(next|prev|left|right|child|parent|link)/i.test(k))
  })
}

function label(o: Inst): string {
  for (const v of Object.values(o.attrs)) if (v.kind === 'prim' && v.type !== 'None') return v.repr
  return '·'
}

interface Pointer { name: string; to: number | null }

function pointers(step: TraceStep): Pointer[] {
  const out: Pointer[] = []
  const seen = new Set<string>()
  for (const f of [...step.stack].reverse()) {
    for (const [name, v] of Object.entries(f.locals)) {
      if (seen.has(name)) continue
      if (v.kind === 'ref' && isInst(step.heap[v.id])) {
        out.push({ name, to: v.id })
        seen.add(name)
      } else if (v.kind === 'prim' && v.type === 'None') {
        out.push({ name, to: null })
        seen.add(name)
      }
    }
  }
  return out
}

function Tag({ names }: { names: string[] }) {
  return (
    <span className="flex min-h-5 flex-wrap justify-center gap-1">
      {names.map((n) => (
        <span key={n} className="rounded bg-mark px-1.5 font-mono text-[11px] font-semibold leading-5 text-mark-ink">{n}</span>
      ))}
    </span>
  )
}

/* ---------- linked list ---------- */

function ListChains({ step, cls, next }: { step: TraceStep; cls: string; next: string }) {
  const heap = step.heap
  const nodes = Object.values(heap).filter((o): o is Inst => isInst(o) && o.className === cls)
  const target = (o: Inst) => {
    const v = o.attrs[next]
    return v && v.kind === 'ref' ? v.id : null
  }
  const pointedAt = new Set(nodes.map(target).filter((x): x is number => x !== null))
  let heads = nodes.filter((o) => !pointedAt.has(o.id))
  if (!heads.length && nodes.length) heads = [nodes[0]] // a cycle: start anywhere
  const ptrs = pointers(step)
  const namesAt = (id: number) => ptrs.filter((p) => p.to === id).map((p) => p.name)
  const nones = ptrs.filter((p) => p.to === null).map((p) => p.name)

  return (
    <div className="flex flex-col gap-4">
      {heads.map((h) => {
        const chain: Inst[] = []
        const seen = new Set<number>()
        let cur: Inst | undefined = h
        while (cur && !seen.has(cur.id)) {
          chain.push(cur)
          seen.add(cur.id)
          const t = target(cur)
          cur = t === null ? undefined : (heap[t] as Inst | undefined)
        }
        const loops = cur !== undefined
        return (
          <div key={h.id} className="flex flex-wrap items-end gap-y-3 overflow-x-auto pb-1">
            {chain.map((n) => (
              <div key={n.id} className="flex items-end">
                <div className="flex flex-col items-center gap-1">
                  <Tag names={namesAt(n.id)} />
                  <div className="flex overflow-hidden rounded-md border-2 border-ink font-mono text-[13px]">
                    <span className="grid min-w-10 place-items-center bg-surface px-2.5 py-2 font-semibold">{label(n)}</span>
                    <span className="grid w-7 place-items-center border-l-2 border-ink bg-paper-2 text-ink-3" aria-hidden="true">•</span>
                  </div>
                </div>
                <span className="mx-1 pb-2 text-ink-3" aria-hidden="true">→</span>
              </div>
            ))}
            <span className="pb-2 font-mono text-[13px] italic text-ink-3">{loops ? '↺ back to a node above' : 'None'}</span>
          </div>
        )
      })}
      {nones.length > 0 && (
        <p className="text-sm text-ink-3">
          Pointing at <span className="font-mono">None</span>: {nones.map((n) => <span key={n} className="mr-1 rounded bg-mark px-1.5 font-mono text-[11px] font-semibold text-mark-ink">{n}</span>)}
        </p>
      )}
    </div>
  )
}

/* ---------- binary tree ---------- */

interface Placed { id: number; x: number; y: number; text: string }

function TreeDrawing({ step, cls, left, right }: { step: TraceStep; cls: string; left: string; right: string }) {
  const heap = step.heap
  const get = (v: PyValue | undefined) => (v && v.kind === 'ref' ? (heap[v.id] as Inst | undefined) : undefined)
  const nodes = Object.values(heap).filter((o): o is Inst => isInst(o) && o.className === cls)
  const pointedAt = new Set<number>()
  nodes.forEach((n) => [get(n.attrs[left]), get(n.attrs[right])].forEach((c) => c && pointedAt.add(c.id)))
  const roots = nodes.filter((n) => !pointedAt.has(n.id))
  const ptrs = pointers(step)

  const placed: Placed[] = []
  const edges: [number, number][] = []
  let col = 0
  const seen = new Set<number>()
  const walk = (n: Inst | undefined, depth: number): number | null => {
    if (!n || seen.has(n.id)) return null
    seen.add(n.id)
    const l = walk(get(n.attrs[left]), depth + 1)
    const x = col++
    const r = walk(get(n.attrs[right]), depth + 1)
    placed.push({ id: n.id, x, y: depth, text: label(n) })
    if (l !== null) edges.push([n.id, l])
    if (r !== null) edges.push([n.id, r])
    return n.id
  }
  roots.forEach((r) => walk(r, 0))
  if (!placed.length) return null

  const W = 52
  const H = 62
  const byId = new Map(placed.map((p) => [p.id, p]))
  const width = col * W + 16
  const height = (Math.max(...placed.map((p) => p.y)) + 1) * H + 24
  return (
    <div className="overflow-x-auto">
      <svg width={width} height={height} role="img" aria-label="Binary tree" className="mx-auto">
        {edges.map(([a, b]) => {
          const p = byId.get(a)!
          const c = byId.get(b)!
          return <line key={`${a}-${b}`} x1={p.x * W + W / 2 + 8} y1={p.y * H + 26} x2={c.x * W + W / 2 + 8} y2={c.y * H + 26} className="stroke-ink-3" strokeWidth={1.5} />
        })}
        {placed.map((p) => {
          const names = ptrs.filter((q) => q.to === p.id).map((q) => q.name)
          const cx = p.x * W + W / 2 + 8
          const cy = p.y * H + 26
          return (
            <g key={p.id}>
              <circle cx={cx} cy={cy} r={17} className={names.length ? 'fill-mark stroke-ink' : 'fill-surface stroke-ink'} strokeWidth={2} />
              <text x={cx} y={cy + 4} textAnchor="middle" className="fill-ink font-mono text-[12px] font-semibold">{p.text}</text>
              {names.length > 0 && (
                <text x={cx} y={cy + 33} textAnchor="middle" className="fill-ink-2 font-mono text-[10px]">{names.join(' ')}</text>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}

/* ---------- entry ---------- */

interface View { cls: string; kind: 'tree' | 'list'; left: string; right: string; next: string }

export function StructureView({ step }: { step: TraceStep }) {
  const classes = [...new Set(Object.values(step.heap).filter(isInst).map((o) => o.className))]
  const views: View[] = []
  for (const cls of classes) {
    const links = linkAttrs(cls, step.heap)
    if (!links.length) continue
    const left = links.find((k) => /left/i.test(k)) ?? ''
    const right = links.find((k) => /right/i.test(k)) ?? ''
    if (left || right) views.push({ cls, kind: 'tree', left, right, next: '' })
    else views.push({ cls, kind: 'list', left: '', right: '', next: links.find((k) => /next|link|child/i.test(k)) ?? links[0] })
  }
  if (!views.length) return null
  return (
    <section aria-label="Structure" className="rounded-2xl border border-line bg-surface">
      <h2 className="border-b border-line px-4 py-2.5 text-sm font-semibold">Structure</h2>
      <div className="flex flex-col gap-4 p-4">
        {views.map((v) =>
          v.kind === 'tree' ? (
            <TreeDrawing key={v.cls} step={step} cls={v.cls} left={v.left} right={v.right} />
          ) : (
            <ListChains key={v.cls} step={step} cls={v.cls} next={v.next} />
          ),
        )}
      </div>
    </section>
  )
}
