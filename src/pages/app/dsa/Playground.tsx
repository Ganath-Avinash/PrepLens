import type { ReactNode } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertCircle, Loader2, Lock, Pencil, Play } from 'lucide-react'
import { Watermark } from '../../../components/Watermark'
import { usePlan } from '../../../lib/plans'
import { PageHeader } from '../AppShell'
import { btn } from '../../../components/ui'
import { CodeEditor } from '../../../components/CodeEditor'
import type { CodeEditorHandle } from '../../../components/CodeEditor'
import { CodeLines } from '../../../components/CodeLines'
import { ArrayView } from '../../../components/ArrayView'
import { ShareButton } from '../../../components/ShareButton'
import { SaveRunButton } from '../../../components/SaveRunButton'
import { decodeCode } from '../../../lib/share'
import { AskAI } from '../../../components/AskAI'
import { ReadAloud } from '../../../components/ReadAloud'
import { StructureView } from '../../../components/StructureView'
import { FramesPanel, ObjectsPanel, OutputPanel } from '../../../components/TracePanels'
import { PlayerBar } from '../../../engine/player/PlayerBar'
import { usePlayer } from '../../../engine/player/usePlayer'
import { narrate } from '../../../engine/python/narrate'
import { onStatus, preloadPython, runPython } from '../../../engine/python/client'
import { recordRun } from '../../../progress/store'
import type { EngineStatus } from '../../../engine/python/client'
import { pyExamples } from '../../../data/pyExamples'
import { lessonBySlug } from '../../../data/lessons'
import type { Trace } from '../../../types/trace'

export default function DsaPlayground() {
  const [params] = useSearchParams()
  const fromLesson = lessonBySlug(params.get('lesson') ?? undefined)
  const [code, setCode] = useState(decodeCode(params.get('code')) ?? fromLesson?.starter ?? pyExamples[0].code)
  const { limits } = usePlan()
  const [predict, setPredict] = useState(false)
  const [guess, setGuess] = useState('')
  const [trace, setTrace] = useState<Trace | null>(null)
  const [running, setRunning] = useState(false)
  const [problem, setProblem] = useState('')
  const [engine, setEngine] = useState<EngineStatus>('idle')
  const steps = trace?.steps ?? []
  const player = usePlayer(steps.length, 1100)
  const editor = useRef<CodeEditorHandle>(null)

  // Start downloading Python as soon as the page opens, so Visualize feels instant later.
  useEffect(() => {
    preloadPython()
    return onStatus(setEngine)
  }, [])

  const lines = useMemo(() => (trace ? trace.code.split('\n') : []), [trace])
  const step = steps[player.index]
  const prev = steps[player.index - 1]

  const say = step ? narrate(prev, step, lines) : ''

  async function visualize() {
    setRunning(true)
    setProblem('')
    try {
      const t = await runPython(code)
      setTrace(t)
      recordRun('python')
      player.reset()
      if (t.error && !t.steps.length) setProblem(`${t.error.type}${t.error.line ? ` on line ${t.error.line}` : ''}: ${t.error.message}`)
    } catch (e) {
      setProblem(e instanceof Error ? e.message : 'Something went wrong while running your code.')
    } finally {
      setRunning(false)
    }
  }

  const stepping = !!trace && steps.length > 0
  const onLine = (n: number) => {
    if (!predict) return jumpToLine(n)
    const next = steps[player.index + 1]
    if (!next) return
    setGuess(n === next.line ? `Correct. Line ${n} runs next.` : `Not quite. Line ${next.line} runs next, not ${n}.`)
    player.next()
  }
  const jumpToLine = (n: number) => {
    const from = steps.findIndex((s, i) => i > player.index && s.line === n && s.event === 'line')
    const any = from >= 0 ? from : steps.findIndex((s) => s.line === n && s.event === 'line')
    if (any >= 0) player.goTo(any)
  }

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="DSA playground"
        description="Write or paste a Python program, press Visualize, then step through it. Click any line to jump to it."
        actions={
          <>
            <label className="sr-only" htmlFor="py-example">Load an example</label>
            <select
              id="py-example"
              className="rounded-lg border border-line bg-surface px-3 py-2 text-[15px] text-ink"
              defaultValue=""
              onChange={(e) => {
                const ex = pyExamples.find((x) => x.id === e.target.value)
                if (ex) {
                  setCode(ex.code)
                  setTrace(null)
                  setProblem('')
                }
              }}
            >
              <option value="" disabled>Load an example</option>
              {pyExamples.map((ex) => (
                <option key={ex.id} value={ex.id}>{ex.label}</option>
              ))}
            </select>
            <SaveRunButton track="python" code={code} />
            <ShareButton path="/app/dsa/playground" code={code} />
            <button type="button" className={btn.primary} onClick={visualize} disabled={running}>
              {running ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Play className="size-4" aria-hidden="true" />}
              {running ? 'Running' : 'Visualize'}
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-3 px-5 pt-5 sm:px-8">
        {engine === 'loading' && (
          <p role="status" className="flex items-center gap-2 text-sm text-ink-3">
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            Loading Python. This takes a few seconds the first time, then it is cached.
          </p>
        )}
        {engine === 'failed' && (
          <Problem>
            Python could not load. Check your internet connection, then{' '}
            <button type="button" onClick={() => window.location.reload()} className="font-semibold text-trace underline underline-offset-2">
              reload the page
            </button>
            .
          </Problem>
        )}
        {problem && <Problem>{problem}</Problem>}
        {trace?.truncated && <Problem tone="note">Stopped after {steps.length} steps. This usually means a loop that never ends. Showing everything up to that point.</Problem>}
        {trace?.error && steps.length > 0 && (
          <Problem>{trace.error.type}{trace.error.line ? ` on line ${trace.error.line}` : ''}: {trace.error.message}</Problem>
        )}
      </div>

      <div className="grid flex-1 items-start gap-4 px-5 py-5 sm:px-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Code: editable until you press Visualize, then a read-only view with the running line marked */}
        <section aria-label="Code" className="flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface xl:sticky xl:top-4 xl:max-h-[calc(100dvh-2rem)] xl:overflow-y-auto">
          <div>
            <div className="flex items-center justify-between bg-code-bg px-4 py-2 text-[13px] text-code-dim">
              <span className="font-mono">main.py</span>
              <Watermark />
              {stepping ? (
                <button type="button" onClick={() => { setTrace(null); setTimeout(() => editor.current?.focus(), 50) }} className="flex items-center gap-1.5 text-code-ink hover:text-mark">
                  <Pencil className="size-3.5" aria-hidden="true" /> Edit code
                </button>
              ) : (
                <span>{code.split('\n').length} lines</span>
              )}
            </div>
            {stepping ? (
              <CodeLines code={trace.code} activeLine={step?.line} onLineClick={onLine} className="min-h-[11rem]" />
            ) : (
              <>
                <CodeEditor ref={editor} value={code} onChange={setCode} language="python" onRun={visualize} label="Python code" />
                <p className="border-t border-white/10 bg-code-bg px-4 py-1.5 text-xs text-code-dim">Ctrl + Enter to visualize.</p>
              </>
            )}
          </div>
          {stepping && (
            <div className="flex flex-col gap-3 p-3">
              <PlayerBar player={player} />
              <div className="flex flex-wrap items-center gap-3">
              {!limits.predict ? (
                <Link to="/signup" className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm text-ink-3 hover:text-ink" title="Create a free account to use predict mode">
                  <Lock className="size-3.5" aria-hidden="true" /> Predict mode
                </Link>
              ) : (
              <button
                type="button"
                aria-pressed={predict}
                onClick={() => { setPredict(!predict); setGuess('') }}
                className="rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink aria-pressed:border-ink aria-pressed:text-ink"
              >
                {predict ? 'Predict mode on' : 'Predict mode'}
              </button>
              )}
              <ReadAloud text={say} />
              </div>
            </div>
          )}
          {stepping && predict && (
            <p role="status" className="mx-3 mb-3 rounded-lg bg-paper-2 px-3 py-2 text-sm">
              {guess || 'Click the line you think runs next. The answer shows here and the program moves on.'}
            </p>
          )}
          {stepping && step && (
            <p className="mx-3 mb-3 border-l-2 border-mark pl-3 text-[15px] leading-snug text-ink" aria-live="polite">
              {say}
            </p>
          )}
        </section>

        {/* What the program is doing right now */}
        <div className="flex min-w-0 flex-col gap-4">
          {stepping && step ? (
            <>
              <ArrayView step={step} prev={prev} />
              <StructureView step={step} />
              <FramesPanel step={step} prev={prev} />
              <ObjectsPanel step={step} />
              <OutputPanel step={step} />
              <AskAI kind="python" code={trace.code} context={`Line ${step.line}. ${say}`} stepKey={player.index} />
            </>
          ) : (
            <div className="grid place-items-center rounded-2xl border border-dashed border-ink-3/50 bg-surface px-6 py-16 text-center">
              <p className="max-w-[38ch] text-ink-2">
                Press <strong>Visualize</strong> to run your code. Frames, objects and output will appear here, one step at a time.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function Problem({ children, tone = 'error' }: { children: ReactNode; tone?: 'error' | 'note' }) {
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={`flex items-start gap-2 rounded-lg border px-3.5 py-3 text-sm text-ink ${tone === 'error' ? 'border-drop/40 bg-drop/8' : 'border-line bg-paper-2'}`}>
      <AlertCircle className={`mt-0.5 size-4 shrink-0 ${tone === 'error' ? 'text-drop' : 'text-ink-3'}`} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
