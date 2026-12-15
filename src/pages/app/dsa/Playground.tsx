import type { ReactNode } from 'react'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, MessageCircleQuestion, Play } from 'lucide-react'
import { PageHeader, PreviewNote } from '../AppShell'
import { btn } from '../../../components/ui'
import { lessonBySlug, lessons } from '../../../data/lessons'

const examples = lessons.filter((l) => l.track === 'python')

/*
  Placeholder layout for the Python visualizer.
  Wiring plan (see types/trace.ts):
    1. Replace the <textarea> with Monaco.
    2. "Visualize" posts the code to a Pyodide Web Worker that returns a Trace.
    3. Step controls move an index through trace.steps; panels render steps[i].
*/
export default function DsaPlayground() {
  const [params] = useSearchParams()
  const fromLesson = lessonBySlug(params.get('lesson') ?? undefined)
  const [code, setCode] = useState(fromLesson?.starter ?? examples[0].starter)
  const [status, setStatus] = useState<string>('')

  return (
    <div className="flex min-h-dvh flex-col">
      <PageHeader
        title="Python visualizer"
        description="Write or paste a program, press Visualize, then step through it."
        actions={
          <>
            <label className="sr-only" htmlFor="py-example">Load an example</label>
            <select
              id="py-example"
              className="rounded-lg border border-line bg-surface px-3 py-2 text-[15px] text-ink"
              defaultValue=""
              onChange={(e) => {
                const ex = lessonBySlug(e.target.value)
                if (ex) setCode(ex.starter)
              }}
            >
              <option value="" disabled>Load an example</option>
              {examples.map((ex) => (
                <option key={ex.slug} value={ex.slug}>{ex.title}</option>
              ))}
            </select>
            <button
              type="button"
              className={btn.primary}
              onClick={() => setStatus('The Python engine is not connected yet. This screen shows the final layout.')}
            >
              <Play className="size-4" aria-hidden="true" />
              Visualize
            </button>
          </>
        }
      />

      <div className="flex flex-col gap-4 px-5 py-5 sm:px-8">
        <PreviewNote>Preview: the editor and panels are in place; the Pyodide engine is being wired up.</PreviewNote>
        {status && (
          <p role="status" className="text-sm text-ink-2">{status}</p>
        )}
      </div>

      <div className="grid flex-1 gap-4 px-5 pb-5 sm:px-8 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Editor */}
        <section aria-label="Code" className="flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-line">
          <div className="flex items-center justify-between bg-code-bg px-4 py-2 text-[13px] text-code-dim">
            <span className="font-mono">main.py</span>
            <span>{code.split('\n').length} lines</span>
          </div>
          <label htmlFor="py-code" className="sr-only">Python code</label>
          <textarea
            id="py-code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            spellCheck={false}
            className="flex-1 resize-none bg-code-bg px-4 py-3 font-mono text-[13px] leading-[1.7] text-code-ink caret-mark focus:outline-none"
          />
          {/* Step controls */}
          <div className="flex items-center gap-3 border-t border-line bg-surface px-3 py-2.5">
            <div className="flex gap-1" aria-label="Step controls">
              {[
                [ChevronsLeft, 'First step'],
                [ChevronLeft, 'Previous step'],
                [ChevronRight, 'Next step'],
                [ChevronsRight, 'Last step'],
              ].map(([Icon, label]) => {
                const I = Icon as typeof ChevronLeft
                return (
                  <button key={label as string} type="button" disabled aria-label={label as string} className="grid size-8 place-items-center rounded-md text-ink-2 disabled:opacity-35">
                    <I className="size-4" />
                  </button>
                )
              })}
            </div>
            <input type="range" disabled className="h-1.5 flex-1 opacity-40" aria-label="Scrub through steps" />
            <span className="text-sm tabular-nums text-ink-3">Step 0 of 0</span>
          </div>
        </section>

        {/* Runtime panels */}
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <Panel title="Frames" empty="Each function call appears here with its local variables. The running one is on top." />
          <Panel title="Objects" empty="Lists, dicts and your own classes are drawn here, with arrows from the variables that point at them." />
          <Panel title="Output" empty="Anything your program prints shows up here, step by step." mono />
          <Panel
            title="Ask the tutor"
            icon={<MessageCircleQuestion className="size-4" aria-hidden="true" />}
            empty="Ask why a step happened, or get a hint when your code fails. Answers are based on the real run."
          />
        </div>
      </div>
    </div>
  )
}

export function Panel({ title, empty, icon, mono }: { title: string; empty: string; icon?: ReactNode; mono?: boolean }) {
  return (
    <section aria-label={title} className="flex min-h-40 flex-col rounded-2xl border border-line bg-surface">
      <h2 className="flex items-center gap-2 border-b border-line px-4 py-2.5 text-sm font-semibold">
        {icon}
        {title}
      </h2>
      <p className={`m-auto max-w-[36ch] px-4 py-6 text-center text-sm leading-relaxed text-ink-3 ${mono ? '' : ''}`}>{empty}</p>
    </section>
  )
}
