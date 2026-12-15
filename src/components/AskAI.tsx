import { useEffect, useRef, useState } from 'react'
import { ArrowUp, Volume2, VolumeX } from 'lucide-react'
import { BuddyMark } from './BuddyMark'
import { askAi } from '../lib/ai'
import { usePlan } from '../lib/plans'
import { SPEEDS, canSpeak, speak, stopSpeaking } from '../lib/speak'

interface Props {
  kind: 'python' | 'sql'
  code: string
  /** A short description of the current step (the narration is a good choice). */
  context: string
  /** Changes whenever the step changes, so an old conversation is cleared. */
  stepKey: string | number
}

const dayKey = (id: string) => `ypb-ai-${id}-${new Date().toISOString().slice(0, 10)}`
function usedToday(id: string) {
  try {
    return Number(localStorage.getItem(dayKey(id))) || 0
  } catch {
    return 0
  }
}

type Turn = { id: number; from: 'you' | 'buddy'; text: string; failed?: boolean }

const SUGGESTIONS: Record<Props['kind'], { label: string; question?: string }[]> = {
  python: [
    { label: 'Explain this step' },
    { label: 'Why did a value change?', question: 'Why did a value change on this step?' },
    { label: 'What happens next?', question: 'What will happen on the next step, and why?' },
  ],
  sql: [
    { label: 'Explain this stage' },
    { label: 'Why these rows?', question: 'Why were these rows kept or dropped at this stage?' },
    { label: 'What runs next?', question: 'Which clause runs after this one, and what does it do?' },
  ],
}

/** The tutor: a small chat about the step you are on. Answers can be read aloud. */
export function AskAI({ kind, code, context, stepKey }: Props) {
  const { plan, limits, user } = usePlan()
  const [used, setUsed] = useState(() => usedToday(user?.id ?? 'guest'))
  const [turns, setTurns] = useState<Turn[]>([])
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [speaking, setSpeaking] = useState<number | null>(null)
  const nextId = useRef(1)
  const scroller = useRef<HTMLDivElement>(null)
  const latest = useRef({ code, context })
  latest.current = { code, context }

  // A new step or new code means old answers no longer apply.
  useEffect(() => {
    setTurns([])
    setSpeaking(null)
    stopSpeaking()
  }, [stepKey, code])
  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: 'smooth' })
  }, [turns, busy])

  async function ask(question?: string, label?: string) {
    if (busy) return
    const uid = user?.id ?? 'guest'
    const asked = question ?? label ?? 'Explain this step'
    if (usedToday(uid) >= limits.ai) {
      const more = plan === 'guest' ? 'Create a free account for 15 a day, or Pro for unlimited.' : 'Pro has no daily limit.'
      setTurns((t) => [
        ...t,
        { id: nextId.current++, from: 'you', text: asked },
        { id: nextId.current++, from: 'buddy', text: `You have used all ${limits.ai} answers for today on the ${plan === 'guest' ? 'Guest' : 'Account'} plan. ${more}`, failed: true },
      ])
      setText('')
      return
    }
    const key = `${stepKey}`
    setTurns((t) => [...t, { id: nextId.current++, from: 'you', text: asked }])
    setText('')
    setBusy(true)
    const result = await askAi({ kind, code: latest.current.code, context: latest.current.context, question })
    if (result.ok) {
      localStorage.setItem(dayKey(uid), String(usedToday(uid) + 1))
      setUsed(usedToday(uid))
    }
    if (key !== `${stepKey}`) return // the learner moved on while we waited
    setTurns((t) => [...t, { id: nextId.current++, from: 'buddy', text: result.ok ? result.text : result.message, failed: !result.ok }])
    setBusy(false)
  }

  function listen(t: Turn) {
    if (speaking === t.id) {
      stopSpeaking()
      setSpeaking(null)
      return
    }
    speak(t.text, SPEEDS[0].rate)
    setSpeaking(t.id)
    const u = window.speechSynthesis
    const poll = window.setInterval(() => {
      if (!u.speaking) {
        window.clearInterval(poll)
        setSpeaking((s) => (s === t.id ? null : s))
      }
    }, 400)
  }

  return (
    <section aria-label="Prep Buddy, your tutor" className="flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="flex items-center gap-3 border-b border-line px-4 py-3">
        <BuddyMark className="size-9 shrink-0" />
        <div className="min-w-0">
          <h2 className="text-[15px] font-semibold leading-tight">Prep Buddy</h2>
          <p className="truncate text-[13px] text-ink-3">
            Ask about the step you are on{Number.isFinite(limits.ai) ? ` · ${Math.max(0, limits.ai - used)} of ${limits.ai} answers left today` : ''}
          </p>
        </div>
      </header>

      <div ref={scroller} className="flex max-h-72 min-h-28 flex-col gap-3 overflow-y-auto px-4 py-4" aria-live="polite">
        {turns.length === 0 && !busy && (
          <p className="max-w-[40ch] text-[15px] leading-relaxed text-ink-2">
            Stuck on this step? Pick a question below or type your own. I only look at the code and step in front of you.
          </p>
        )}
        {turns.map((t) =>
          t.from === 'you' ? (
            <p key={t.id} className="max-w-[85%] self-end rounded-2xl rounded-br-md bg-trace px-3.5 py-2 text-[15px] text-trace-ink">
              {t.text}
            </p>
          ) : (
            <div key={t.id} className="flex max-w-[92%] flex-col items-start gap-1.5 self-start">
              <p className={`rounded-2xl rounded-bl-md bg-paper-2 px-3.5 py-2.5 text-[15px] leading-relaxed ${t.failed ? 'text-ink-2' : 'text-ink'}`}>{t.text}</p>
              {!t.failed && canSpeak && (
                <button
                  type="button"
                  onClick={() => listen(t)}
                  className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-1 text-[13px] text-ink-3 transition-colors hover:text-ink"
                  aria-label={speaking === t.id ? 'Stop reading the answer' : 'Read the answer aloud'}
                >
                  {speaking === t.id ? <VolumeX className="size-3.5" aria-hidden="true" /> : <Volume2 className="size-3.5" aria-hidden="true" />}
                  {speaking === t.id ? 'Stop' : 'Listen'}
                </button>
              )}
            </div>
          ),
        )}
        {busy && (
          <p className="flex items-center gap-1 self-start rounded-2xl rounded-bl-md bg-paper-2 px-4 py-3" role="status" aria-label="Prep Buddy is thinking">
            {[0, 150, 300].map((d) => (
              <span key={d} className="size-1.5 animate-pulse rounded-full bg-ink-3" style={{ animationDelay: `${d}ms` }} />
            ))}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-3 border-t border-line px-4 py-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested questions">
          {SUGGESTIONS[kind].map((s) => (
            <button
              key={s.label}
              type="button"
              disabled={busy}
              onClick={() => ask(s.question, s.label)}
              className="rounded-full border border-line px-3 py-1 text-[13px] text-ink-2 transition-colors hover:border-ink-3 hover:text-ink disabled:opacity-50"
            >
              {s.label}
            </button>
          ))}
        </div>
        <form
          className="flex items-center gap-2 rounded-xl border border-line bg-paper py-1.5 pl-3.5 pr-1.5 transition-colors focus-within:border-trace focus-within:ring-2 focus-within:ring-trace/25"
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim()) ask(text.trim())
          }}
        >
          <label htmlFor="ai-q" className="sr-only">Your question</label>
          <input
            id="ai-q"
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={300}
            placeholder="Ask anything about this step"
            className="min-w-0 flex-1 bg-transparent py-1 text-[15px] placeholder:text-ink-3 focus:outline-none"
          />
          <button
            type="submit"
            disabled={busy || !text.trim()}
            aria-label="Send question"
            className="grid size-8 shrink-0 place-items-center rounded-lg bg-trace text-trace-ink transition-opacity disabled:opacity-35"
          >
            <ArrowUp className="size-4" aria-hidden="true" />
          </button>
        </form>
      </div>
    </section>
  )
}
