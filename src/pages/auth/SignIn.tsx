import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { Loader2 } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { FormAlert, PasswordField, TextField, validateEmail } from './fields'
import { btn } from '../../components/ui'
import { AuthError, DEMO_ACCOUNTS, safeRedirect, useAuth } from '../../lib/auth'

export default function SignIn() {
  const { signIn, continueAsGuest } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = safeRedirect((location.state as { from?: unknown } | null)?.from)

  const [params] = useSearchParams()
  const preset = DEMO_ACCOUNTS.find((d) => d.id === `demo-${params.get('demo')}`)
  const [email, setEmail] = useState(preset?.email ?? '')
  const [password, setPassword] = useState(preset?.password ?? '')
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({})
  const [busy, setBusy] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next = {
      email: validateEmail(email),
      password: password ? '' : 'Enter your password.',
    }
    setErrors(next)
    if (next.email || next.password) return

    setBusy(true)
    try {
      await signIn({ email, password })
      navigate(from, { replace: true })
    } catch (err) {
      setErrors({ form: err instanceof AuthError ? err.message : 'Sign in failed. Try again.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Sign in"
      subtitle={
        <>
          New here?{' '}
          <Link to="/signup" state={location.state} className="font-semibold text-trace underline-offset-4 hover:underline">
            Create a free account
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-3.5">
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: '' })) }}
          onBlur={() => email && setErrors((x) => ({ ...x, email: validateEmail(email) }))}
          error={errors.email}
          autoFocus={!preset}
        />
        <PasswordField
          label="Password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: '' })) }}
          error={errors.password}
        />
        <button type="submit" className={`${btn.primary} ${btn.lg} w-full`} disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? 'Signing in' : 'Sign in'}
        </button>
      </form>

      <div className="my-4 flex items-center gap-3 text-sm text-ink-3">
        <span className="h-px flex-1 bg-line" />
        or
        <span className="h-px flex-1 bg-line" />
      </div>

      <button
        type="button"
        className={`${btn.outline} w-full`}
        onClick={() => {
          try {
            continueAsGuest()
            navigate(from, { replace: true })
          } catch (err) {
            setErrors({ form: err instanceof AuthError ? err.message : 'Could not start a guest session. Try again.' })
          }
        }}
      >
        Continue as guest
      </button>
      <p className="mt-2.5 text-center text-[13px] text-ink-3">Guest progress is cleared when you leave, unless you create an account.</p>

      <div className="mt-4 rounded-xl bg-paper-2 px-3.5 py-3">
        <p className="text-[13px] text-ink-2">Prototype accounts, one for each plan:</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {DEMO_ACCOUNTS.map((d) => (
            <button
              key={d.id}
              type="button"
              className="rounded-lg border border-line bg-surface px-3 py-1.5 text-[13px] font-medium text-ink hover:border-ink-3"
              onClick={() => {
                setEmail(d.email)
                setPassword(d.password)
                setErrors({})
              }}
            >
              Fill in {d.plan === 'pro' ? 'Pro' : 'Account'} login
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  )
}
