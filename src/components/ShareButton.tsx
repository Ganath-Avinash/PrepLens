import { useState } from 'react'
import { Check, Link2 } from 'lucide-react'
import { btn } from './ui'
import { copyShareLink } from '../lib/share'

export function ShareButton({ path, code }: { path: string; code: string }) {
  const [state, setState] = useState<'idle' | 'ok' | 'fail'>('idle')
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
