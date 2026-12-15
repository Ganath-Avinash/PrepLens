import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Link2, Lock } from 'lucide-react'
import { usePlan } from '../lib/plans'
import { btn } from './ui'
import { copyShareLink } from '../lib/share'

export function ShareButton({ path, code }: { path: string; code: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
  const { limits } = usePlan()
  if (!limits.share) {
    return (
      <Link to="/signup" className={btn.outline} title="Create a free account to share links">
        <Lock className="size-4" aria-hidden="true" /> Share
      </Link>
    )
  }
  return (
    <button
      type="button"
      className={btn.outline}
      onClick={async () => {
        setState((await copyShareLink(path, code)) ? 'ok' : 'fail')
        setTimeout(() => setState('idle'), 2000)
      }}
    >
      {state === 'ok' ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
      {state === 'ok' ? 'Link copied' : state === 'fail' ? 'Copy failed' : 'Share'}
    </button>
  )
}
