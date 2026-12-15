/// <reference lib="webworker" />
/*
  Python runs here, off the main thread, so an infinite loop can never freeze the page.
  Pyodide (CPython compiled to WebAssembly) is fetched from a CDN the first time and cached by the browser.
*/
import tracerSource from './tracer.py?raw'

const PYODIDE_VERSION = '0.29.3'
const BASE = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`

type PyodideLike = {
  runPython: (code: string) => unknown
  globals: { set: (k: string, v: unknown) => void }
}

let pyodide: PyodideLike | null = null

async function init() {
  const mod = await import(/* @vite-ignore */ `${BASE}pyodide.mjs`)
  pyodide = (await mod.loadPyodide({ indexURL: BASE })) as PyodideLike
  pyodide.runPython(tracerSource)
}

self.onmessage = async (e: MessageEvent<{ type: 'init' } | { type: 'run'; id: number; code: string; maxSteps: number }>) => {
  const msg = e.data
  try {
    if (msg.type === 'init') {
      if (!pyodide) await init()
      self.postMessage({ type: 'ready' })
    } else if (msg.type === 'run') {
      if (!pyodide) await init()
      pyodide!.globals.set('USER_CODE', msg.code)
      pyodide!.globals.set('MAX_STEPS', msg.maxSteps)
      const json = pyodide!.runPython('run_trace(USER_CODE, MAX_STEPS)') as string
      self.postMessage({ type: 'result', id: msg.id, json })
    }
  } catch (err) {
    self.postMessage({ type: 'fail', id: (msg as { id?: number }).id, message: err instanceof Error ? err.message : String(err) })
  }
}
