import { Link } from 'react-router-dom'
import { Lock } from 'lucide-react'
import { btn } from './ui'
import { PLAN_NAME } from '../lib/plans'
import type { PlanId } from '../lib/plans'

/** Shown where a plan limit is reached: says what the limit is and what unlocks more. */
export function PlanNote({ plan, children }: { plan: PlanId; children: string }) {
  const next = plan === 'guest' ? { to: '/signup', label: 'Create a free account' } : { to: '/#plans', label: 'See the Pro plan' }
  return (
    <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-4 py-3.5">
      <p className="flex items-start gap-2.5 text-[15px] text-ink-2">
        <Lock className="mt-0.5 size-4 shrink-0 text-ink-3" aria-hidden="true" />
        <span>
          {children} <span className="text-ink-3">(You are on the {PLAN_NAME[plan]} plan.)</span>
        </span>
      </p>
      <Link to={next.to} className={btn.outline}>{next.label}</Link>
    </div>
  )
}
