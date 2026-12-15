import type { HeapObject, PyValue, TraceStep } from '../../types/trace'

/** A value in plain text, e.g. `[3, 8, 15]` or `Node object`. */
export function valueText(v: PyValue, heap: Record<number, HeapObject>, depth = 0): string {
  if (v.kind === 'prim') return v.repr
  const o = heap[v.id]
  if (!o) return '…'
  if (o.type === 'function') return o.name
  if (o.type === 'instance') return `${o.className} object`
  if (depth > 0) return o.type
  if (o.type === 'dict') {
    const body = o.entries.slice(0, 5).map(([k, x]) => `${valueText(k, heap, 1)}: ${valueText(x, heap, 1)}`)
    return `{${body.join(', ')}${o.entries.length > 5 ? ', …' : ''}}`
  }
  const body = o.items.slice(0, 6).map((x) => valueText(x, heap, 1))
  const [open, close] = o.type === 'list' ? ['[', ']'] : o.type === 'tuple' ? ['(', ')'] : ['{', '}']
  return `${open}${body.join(', ')}${o.items.length > 6 ? ', …' : ''}${close}`
}

/** Which variables in the running frame changed since the previous step. */
export function changedVars(prev: TraceStep | undefined, step: TraceStep): string[] {
  const now = step.stack[step.stack.length - 1]
  if (!now) return []
  const before = prev && prev.stack.length === step.stack.length ? prev.stack[prev.stack.length - 1] : undefined
  return Object.keys(now.locals).filter((k) => {
    const a = now.locals[k]
    const b = before?.locals[k]
    if (!before) return false
    if (!b) return true
    return valueText(a, step.heap) !== valueText(b, prev!.heap)
  })
}

/** One or two plain sentences describing what is happening at this step. */
export function narrate(prev: TraceStep | undefined, step: TraceStep, source: string[]): string {
  const frame = step.stack[step.stack.length - 1]
  const fname = frame?.name === '<module>' ? 'the program' : `${frame?.name}()`
  const src = (source[step.line - 1] ?? '').trim()

  if (step.error) return `${step.error.type}: ${step.error.message}. The program stops here.`
  if (step.event === 'call') {
    const args = Object.entries(frame.locals).map(([k, v]) => `${k}=${valueText(v, step.heap)}`).join(', ')
    return `Call ${frame.name}(${args}). Python makes a new frame for it and jumps to its first line.`
  }
  if (step.event === 'return') {
    const val = step.returnValue ? valueText(step.returnValue, step.heap) : 'None'
    return frame?.name === '<module>' ? 'The program has finished.' : `${fname} returns ${val}. Its frame is removed and the caller continues.`
  }
  if (!prev) return `The program starts at line ${step.line}: ${src || '(blank)'}`
  const changes = changedVars(prev, step)
    .slice(0, 3)
    .map((k) => `${k} is now ${valueText(frame.locals[k], step.heap)}`)
  const head = changes.length ? `${changes.join(', ')}. ` : ''
  return `${head}Next, line ${step.line}: ${src || '(blank)'}`
}
