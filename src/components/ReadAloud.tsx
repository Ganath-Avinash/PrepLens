import { useEffect, useState } from 'react'
import { Volume2, VolumeX } from 'lucide-react'
import { SPEEDS, canSpeak, speak, stopSpeaking } from '../lib/speak'

/** Speaks `text` whenever it changes while switched on. Starts slow, because code is hard to follow at talking speed. */
export function ReadAloud({ text }: { text: string }) {
  const [on, setOn] = useState(false)
  const [speed, setSpeed] = useState(0)

  useEffect(() => {
    if (on && text) speak(text, SPEEDS[speed].rate)
  }, [on, text, speed])
  useEffect(() => () => stopSpeaking(), [])

  if (!canSpeak) return null
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        aria-pressed={on}
        onClick={() => {
          if (on) stopSpeaking()
          setOn(!on)
        }}
        className="flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm text-ink-2 hover:text-ink aria-pressed:border-ink aria-pressed:text-ink"
      >
        {on ? <Volume2 className="size-4" aria-hidden="true" /> : <VolumeX className="size-4" aria-hidden="true" />}
        {on ? 'Reading aloud' : 'Read aloud'}
      </button>
      <div role="radiogroup" aria-label="Reading speed" className="flex rounded-lg border border-line p-0.5 text-sm">
        {SPEEDS.map((s, i) => (
          <button key={s.label} type="button" role="radio" aria-checked={speed === i} onClick={() => setSpeed(i)} className={`rounded-md px-2.5 py-1 ${speed === i ? 'bg-ink text-on-ink' : 'text-ink-2 hover:text-ink'}`}>
            {s.label}
          </button>
        ))}
      </div>
    </div>
  )
}
