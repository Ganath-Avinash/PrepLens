import type { Trace } from '../../types/trace'

export type EngineStatus = 'idle' | 'loading' | 'ready' | 'failed'

const RUN_TIMEOUT_MS = 8000
const MAX_STEPS = 1000

let worker: Worker | null = null
let status: EngineStatus = 'idle'
let nextId = 1
const listeners = new Set<(s: EngineStatus) => void>()
const pending = new Map<number, { resolve: (t: Trace) => void; reject: (e: Error) => void; timer: number }>()

function setStatus(s: EngineStatus) {
  status = s
  listeners.forEach((l) => l(s))
}

export function onStatus(fn: (s: EngineStatus) => void) {
  listeners.add(fn)
  fn(status)
  return () => {
    listeners.delete(fn)
  }
}

function start() {
  worker = new Worker(new URL('./worker.ts', import.meta.url), { type: 'module' })
  setStatus('loading')
  worker.onmessage = (e: MessageEvent) => {
    const m = e.data
    if (m.type === 'ready') setStatus('ready')
    else if (m.type === 'result') {
      const p = pending.get(m.id)
      if (p) {
        window.clearTimeout(p.timer)
        pending.delete(m.id)
        p.resolve(JSON.parse(m.json) as Trace)
      }
    } else if (m.type === 'fail') {
      if (m.id === undefined) setStatus('failed')
      const p = pending.get(m.id)
      if (p) {
        window.clearTimeout(p.timer)
        pending.delete(m.id)
        p.reject(new Error(m.message))
      }
    }
  }
  worker.onerror = () => setStatus('failed')
  worker.postMessage({ type: 'init' })
}

/** Starts loading Python in the background. Safe to call many times. */
export function preloadPython() {
  if (!worker) start()
}

export function runPython(code: string): Promise<Trace> {
  if (!worker) start()
  const id = nextId++
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      // The program ran too long (or Python never finished loading). Restart the worker so the page stays usable.
      pending.delete(id)
      worker?.terminate()
      worker = null
      setStatus('idle')
      reject(new Error('This program took too long to run, so it was stopped. Check for a loop that never ends.'))
    }, RUN_TIMEOUT_MS + (status === 'ready' ? 0 : 30000))
    pending.set(id, { resolve, reject, timer })
    worker!.postMessage({ type: 'run', id, code, maxSteps: MAX_STEPS })
  })
}
