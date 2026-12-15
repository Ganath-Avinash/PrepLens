import { useState } from 'react'
import { CheckCircle2, XCircle } from 'lucide-react'

export interface QuizQuestion {
  q: string
  options: string[]
  answer: number
  why: string
}

/** Pick an answer, see right or wrong straight away with the reason. Answers can be changed only before checking. */
export function Quiz({
  questions,
  onComplete,
  onAnswer,
  start = 1,
  showScore = true,
}: {
  questions: QuizQuestion[]
  onComplete?: (score: number) => void
  /** Called once per question, when it is answered. Feeds the revision queue. */
  onAnswer?: (index: number, correct: boolean) => void
  /** Number shown on the first question. */
  start?: number
  showScore?: boolean
}) {
  const [picked, setPicked] = useState<(number | null)[]>(() => questions.map(() => null))
  const answered = picked.filter((p) => p !== null).length
  const score = picked.filter((p, i) => p === questions[i].answer).length

  return (
    <div className="flex flex-col gap-6">
      {questions.map((item, qi) => {
        const choice = picked[qi]
        return (
          <fieldset key={qi} className="flex flex-col gap-2">
            <legend className="mb-1 font-medium">{qi + start}. {item.q}</legend>
            {item.options.map((opt, oi) => {
              const isChoice = choice === oi
              const right = choice !== null && oi === item.answer
              const wrong = isChoice && oi !== item.answer
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={choice !== null}
                  onClick={() => {
                    const next = picked.map((p, i) => (i === qi ? oi : p))
                    setPicked(next)
                    onAnswer?.(qi, oi === item.answer)
                    if (next.every((p) => p !== null)) onComplete?.(next.filter((p, i) => p === questions[i].answer).length)
                  }}
                  className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-left text-[15px] transition-colors ${
                    right ? 'border-keep bg-keep/10' : wrong ? 'border-drop bg-drop/8' : 'border-line bg-surface enabled:hover:border-ink-3'
                  }`}
                >
                  {right ? <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-keep" aria-label="Correct" /> : wrong ? <XCircle className="mt-0.5 size-4 shrink-0 text-drop" aria-label="Wrong" /> : <span className="mt-0.5 size-4 shrink-0 rounded-full border border-line" aria-hidden="true" />}
                  {opt}
                </button>
              )
            })}
            {choice !== null && <p className="text-sm text-ink-2" role="status">{item.why}</p>}
          </fieldset>
        )
      })}
      {showScore && answered === questions.length && (
        <p className="font-semibold" role="status">You got {score} of {questions.length}.{score === questions.length ? ' Nicely done.' : ' Read the explanations above, then try the playground.'}</p>
      )}
    </div>
  )
}
