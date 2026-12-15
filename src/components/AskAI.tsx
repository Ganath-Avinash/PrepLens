import { useEffect, useState } from 'react'
import { Loader2, Sparkles } from 'lucide-react'
import { btn } from './ui'
import { askAi } from '../lib/ai'
import type { AiResult } from '../lib/ai'

interface Props {
  kind: 'python' | 'sql'
  code: string
  /** A short description of the current step (the narration is a good choice). */
  context: string
  /** Changes whenever the step changes, so an old answer is cleared. */
  stepKey: string | number
}

/** Optional AI tutor: explains the current step in its own words, or answers a typed question. */
export function AskAI({ kind, code, context, stepKey }: Props) {
  const [question, setQuestion] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<AiResult | null>(null)

  useEffect(() => setResult(null), [stepKey, code])

  async function ask() {
    setBusy(true)
    setResult(await askAi({ kind, code, context, question: question.trim() || undefined }))
    setBusy(false)
  }

  return (
    <section aria-label="Ask the AI tutor" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-4">
      <h2 className="flex items-center gap-2 text-sm font-semibold">
        <Sparkles className="size-4 text-trace" aria-hidden="true" /> Explain this step
      </h2>
      <form
        className="flex flex-wrap gap-2"
        onSubmit={(e) => {
          e.preventDefault()
          ask()
        }}
      >
        <label htmlFor="ai-q" className="sr-only">Optional question</label>
        <input
          id="ai-q"
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          maxLength={300}
          placeholder="Ask a question, or leave blank"
          className="min-w-0 flex-1 rounded-lg border border-line bg-paper px-3 py-2 text-[15px] placeholder:text-ink-3 focus:border-trace focus:outline-none focus:ring-2 focus:ring-trace/25"
        />
        <button type="submit" className={btn.outline} disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
          {busy ? 'Thinking' : 'Explain'}
        </button>
      </form>
      {result && (
        <div role="status" className={result.ok ? 'flex flex-col gap-3' : ''}>
          {result.ok ? (
            <>
              <p className="text-[15px] leading-relaxed">{result.text}</p>
            </>
          ) : (
            <p className="text-sm text-ink-2">{result.message}</p>
          )}
        </div>
      )}
    </section>
  )
}
