import { Link, useNavigate } from 'react-router-dom'
import { Check } from 'lucide-react'
import { btn } from './ui'
import { DEMO_ACCOUNTS, useAuth } from '../lib/auth'
import { PLAN_CARDS } from '../lib/plans'
import type { PlanCard } from '../lib/plans'

/** Three plans, laid out like a pricing table, with the prototype logins underneath. */
export function Pricing() {
  const { continueAsGuest } = useAuth()
  const navigate = useNavigate()

  const action = (p: PlanCard) => {
    if (p.id === 'guest') {
      return (
        <button
          type="button"
          className={`${btn.outline} w-full`}
          onClick={() => {
            continueAsGuest()
            navigate('/app')
          }}
        >
          Continue as guest
        </button>
      )
    }
    if (p.id === 'free') return <Link to="/signup" className={`${btn.primary} w-full`}>Create a free account</Link>
    return <Link to="/signin?demo=pro" className={`${btn.ink} w-full`}>Try Pro with the demo login</Link>
  }

  return (
    <section id="plans" className="scroll-mt-20 border-b border-line">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="max-w-2xl">
          <h2 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl">Pick how you want to <span className="hl">practise.</span></h2>
          <p className="mt-4 text-lg leading-relaxed text-ink-2">
            Start as a guest, create a free account to keep your progress, or go Pro for a full year at a price
            that fits a student budget.
          </p>
        </div>

        <ul className="mt-10 grid gap-5 lg:grid-cols-3">
          {PLAN_CARDS.map((p) => (
            <li key={p.id} className={`flex flex-col rounded-2xl border bg-surface p-6 ${p.id === 'pro' ? 'border-trace ring-1 ring-trace' : 'border-line'}`}>
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="mt-1 text-ink-2">{p.tagline}</p>
              <p className="mt-6 flex items-baseline gap-2">
                <span className="text-5xl font-extrabold tracking-tight tabular-nums">{p.price}</span>
                <span className="text-ink-2">{p.priceNote}</span>
              </p>
              <div className="mt-6">{action(p)}</div>
              <div className="mt-6 border-t border-line pt-5">
                <p className="text-sm font-medium text-ink-2">{p.inherits ? `Everything in ${p.inherits}, and:` : 'Includes:'}</p>
                <ul className="mt-3 flex flex-col gap-2.5">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[15px] leading-snug text-ink-2">
                      <Check className="mt-0.5 size-4 shrink-0 text-keep" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-8 rounded-xl border border-trace/40 bg-trace/10 px-4 py-3 text-[15px] font-medium text-ink">
          * If you are here to evaluate PrepLens, try the Pro plan to see every feature and capability.
        </p>

        <div className="mt-4 rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <p className="text-[15px] text-ink-2">
            * As this is a prototype, you can explore what each plan offers using these account credentials.
          </p>
          <dl className="mt-4 grid gap-4 md:grid-cols-3">
            <Credential title="Guest" lines={['No account needed.', 'Choose “Continue as guest”.']} />
            {DEMO_ACCOUNTS.map((d) => (
              <Credential key={d.id} title={d.plan === 'pro' ? 'Pro' : 'Account'} lines={[`Email: ${d.email}`, `Password: ${d.password}`]} mono />
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}

function Credential({ title, lines, mono }: { title: string; lines: string[]; mono?: boolean }) {
  return (
    <div className="rounded-xl bg-paper-2 px-4 py-3">
      <dt className="text-sm font-semibold">{title}</dt>
      {lines.map((l) => (
        <dd key={l} className={`mt-1 break-all text-[13.5px] text-ink-2 ${mono ? 'font-mono' : ''}`}>{l}</dd>
      ))}
    </div>
  )
}
