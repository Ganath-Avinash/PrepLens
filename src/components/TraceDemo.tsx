import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import { CodeLines } from './CodeLines'
import { binarySearchCode, binarySearchSteps, demoNums } from '../data/demo'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * The landing page's centrepiece: a real-looking step-through of binary search.
 * Autoplays once (unless the visitor prefers reduced motion), and hands control
 * to the visitor the moment they touch any control.
 */
export function TraceDemo({ autoplay = true }: { autoplay?: boolean }) {
  const steps = binarySearchSteps
  const last = steps.length - 1
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(() => autoplay && !prefersReducedMotion())

  // Playback stops by itself at the last step; no extra state update needed.
  const isPlaying = playing && i < last

  useEffect(() => {
    if (!isPlaying) return
    const t = window.setTimeout(() => setI((n) => n + 1), 1300)
    return () => window.clearTimeout(t)
  }, [isPlaying, i])

  const go = (n: number) => {
    setPlaying(false)
    setI(Math.max(0, Math.min(last, n)))
  }

  const step = steps[i]
  const vars: [string, string][] = [
    ['target', '34'],
    ['lo', step.lo === undefined ? '' : String(step.lo)],
    ['hi', step.hi === undefined ? '' : String(step.hi)],
    ['mid', step.mid === undefined ? '' : String(step.mid)],
  ]

  return (
    <div
      className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_0_var(--line),0_24px_48px_-24px_rgb(21_34_56/0.35)]"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(i + 1)
        if (e.key === 'ArrowLeft') go(i - 1)
      }}
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-2.5 text-[13px] text-ink-3">
        <span className="font-mono">binary_search.py</span>
        <span>
          Step <span className="font-semibold text-ink tabular-nums">{i + 1}</span> of {steps.length}
        </span>
      </div>

      <div className="grid md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <CodeLines code={binarySearchCode} activeLine={step.line} />

        <div className="flex flex-col gap-5 p-5">
          {/* The list, with pointer labels under the cells */}
          <div>
            <p className="mb-2 text-[13px] font-medium text-ink-3">nums</p>
            <div className="flex gap-1">
              {demoNums.map((n, idx) => {
                const out =
                  step.lo !== undefined && step.hi !== undefined && (idx < step.lo || idx > step.hi)
                const isMid = idx === step.mid
                return (
                  <div key={idx} className="flex flex-1 flex-col items-center gap-1">
                    <div
                      className={`grid h-9 w-full min-w-7 place-items-center rounded-md border font-mono text-[13px] tabular-nums transition-all duration-300 ${
                        isMid && step.found
                          ? 'border-keep bg-keep text-white'
                          : isMid
                            ? 'border-ink bg-mark text-mark-ink'
                            : out
                              ? 'border-dashed border-line text-ink-3/60'
                              : 'border-line bg-paper text-ink'
                      }`}
                    >
                      {n}
                    </div>
                    <span className="h-4 font-mono text-[11px] leading-4 text-ink-3">
                      {[idx === step.lo && 'lo', isMid && 'mid', idx === step.hi && 'hi'].filter(Boolean).join(' ')}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Variables in the current frame */}
          <div>
            <p className="mb-2 text-[13px] font-medium text-ink-3">find() variables</p>
            <dl className="grid grid-cols-4 gap-1 font-mono text-[13px]">
              {vars.map(([k, v]) => (
                <div key={k} className="rounded-md bg-paper px-2 py-1.5">
                  <dt className="text-ink-3">{k}</dt>
                  <dd className="h-5 font-semibold text-ink tabular-nums">{v || '–'}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Plain-language explanation of the step */}
          <p className="min-h-[3.2em] border-l-2 border-mark pl-3 text-[15px] leading-snug text-ink" aria-live="polite">
            {step.note}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-line px-3 py-2.5">
        <div className="flex items-center gap-1">
          <CtrlButton label="Previous step" onClick={() => go(i - 1)} disabled={i === 0}>
            <ChevronLeft className="size-4" />
          </CtrlButton>
          {i === last ? (
            <CtrlButton label="Replay from the start" onClick={() => { setI(0); setPlaying(true) }}>
              <RotateCcw className="size-4" />
            </CtrlButton>
          ) : (
            <CtrlButton label={isPlaying ? 'Pause' : 'Play'} onClick={() => setPlaying((p) => !p)}>
              {isPlaying ? <Pause className="size-4" /> : <Play className="size-4" />}
            </CtrlButton>
          )}
          <CtrlButton label="Next step" onClick={() => go(i + 1)} disabled={i === last}>
            <ChevronRight className="size-4" />
          </CtrlButton>
        </div>
        <input
          type="range"
          min={0}
          max={last}
          value={i}
          onChange={(e) => go(Number(e.target.value))}
          className="h-1.5 flex-1 cursor-pointer accent-[var(--trace)]"
          aria-label="Scrub through steps"
        />
      </div>
    </div>
  )
}

function CtrlButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-md text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-35 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  )
}
