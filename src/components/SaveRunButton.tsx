import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Check } from 'lucide-react'
import { btn, field } from './ui'
import type { LessonTrack } from '../data/lessons'
import { getSaved, saveRun, suggestName } from '../progress/saved'
import { usePlan } from '../lib/plans'

/** "Save" in a playground header: asks for a name, then keeps the code in the learner's Saved list. */
export function SaveRunButton({ track, code }: { track: LessonTrack; code: string }) {
  const { plan, limits, user } = usePlan()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [state, setState] = useState<'idle' | 'saved' | 'fail'>('idle')
  const input = useRef<HTMLInputElement>(null)
  const box = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    input.current?.select()
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === 'Escape' : !box.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('mousedown', close)
      document.removeEventListener('keydown', close)
    }
  }, [open])

  const submit = () => {
    const ok = (user ? getSaved(user.id).length < limits.saved : false) && saveRun(track, name, code)
    setState(ok ? 'saved' : 'fail')
    setOpen(false)
    setTimeout(() => setState('idle'), 2500)
  }

  if (plan === 'guest') {
    return (
      <Link to="/signup" className={btn.outline} title="Create a free account to save programs and queries">
        <Bookmark className="size-4" aria-hidden="true" /> Save
      </Link>
    )
  }

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        className={btn.outline}
        aria-expanded={open}
        onClick={() => {
          setName(suggestName(track, code))
          setOpen(!open)
        }}
      >
        {state === 'saved' ? <Check className="size-4" aria-hidden="true" /> : <Bookmark className="size-4" aria-hidden="true" />}
        {state === 'saved' ? 'Saved' : state === 'fail' ? (plan === 'free' ? `Limit of ${limits.saved} reached` : 'Could not save') : 'Save'}
      </button>
      {open && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit()
          }}
          className="absolute right-0 top-full z-20 mt-2 flex w-72 flex-col gap-2 rounded-xl border border-line bg-surface p-3 shadow-lg backdrop-blur-xl"
        >
          <label htmlFor={`save-${track}`} className="text-sm font-medium">Name this {track === 'python' ? 'program' : 'query'}</label>
          <input id={`save-${track}`} ref={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={field} />
          <div className="flex items-center justify-between gap-2">
            <Link to="/app/saved" className="text-sm text-trace hover:underline">See saved</Link>
            <button type="submit" className={btn.primary}>Save</button>
          </div>
        </form>
      )}
    </div>
  )
}
