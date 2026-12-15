import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Check, Loader2 } from 'lucide-react'
import { AuthLayout } from './AuthLayout'
import { FormAlert, PasswordField, TextField, passwordRules, validateEmail } from './fields'
import { btn } from '../../components/ui'
import { AuthError, safeRedirect, useAuth } from '../../lib/auth'
import type { Track } from '../../lib/auth'

const TRACKS: { value: Track; label: string; hint: string }[] = [
  { value: 'python', label: 'Python and DSA', hint: 'Loops, recursion, lists, linked lists' },
  { value: 'sql', label: 'SQL', hint: 'Filtering, joins, grouping' },
  { value: 'both', label: 'Both', hint: 'A mix of everything' },
]

type Errors = Partial<Record<'name' | 'email' | 'password' | 'form', string>>

export default function SignUp() {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = safeRedirect((location.state as { from?: unknown } | null)?.from)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [track, setTrack] = useState<Track>('both')
  const [errors, setErrors] = useState<Errors>({})
  const [busy, setBusy] = useState(false)

  const validate = (): Errors => ({
    name: name.trim().length < 2 ? 'Enter your name (at least 2 characters).' : '',
    email: validateEmail(email),
    password: passwordRules.every((r) => r.test(password)) ? '' : 'Your password needs all three items below.',
  })

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const next = validate()
    setErrors(next)
    if (next.name || next.email || next.password) {
      // Move focus to the first broken field so keyboard and screen reader users land on it.
      const first = (['name', 'email', 'password'] as const).find((k) => next[k])
      document.getElementById(`signup-${first}`)?.focus()
      return
    }
    setBusy(true)
    try {
      await signUp({ name, email, password, track })
      navigate(from, { replace: true })
    } catch (err) {
      if (err instanceof AuthError && err.field === 'email') {
        setErrors({ email: err.message })
        document.getElementById('signup-email')?.focus()
      } else setErrors({ form: err instanceof AuthError ? err.message : 'Could not create your account. Try again.' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        <>
          Already have one?{' '}
          <Link to="/signin" state={location.state} className="font-semibold text-trace underline-offset-4 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
        {errors.form && <FormAlert>{errors.form}</FormAlert>}
        <TextField
          id="signup-name"
          label="Name"
          autoComplete="name"
          value={name}
          onChange={(e) => { setName(e.target.value); setErrors((x) => ({ ...x, name: '' })) }}
          error={errors.name}
          autoFocus
        />
        <TextField
          id="signup-email"
          label="Email"
          type="email"
          inputMode="email"
          autoComplete="email"
          value={email}
          onChange={(e) => { setEmail(e.target.value); setErrors((x) => ({ ...x, email: '' })) }}
          onBlur={() => email && setErrors((x) => ({ ...x, email: validateEmail(email) }))}
          error={errors.email}
        />
        <PasswordField
          id="signup-password"
          label="Password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => { setPassword(e.target.value); setErrors((x) => ({ ...x, password: '' })) }}
          error={errors.password}
        />
        {/* Live checklist, so people fix the password before submitting rather than after. */}
        <ul className="-mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm" aria-label="Password requirements">
          {passwordRules.map((r) => {
            const ok = r.test(password)
            return (
              <li key={r.id} className={`flex items-center gap-1.5 ${ok ? 'text-keep' : 'text-ink-3'}`}>
                <Check className={`size-3.5 ${ok ? '' : 'opacity-30'}`} aria-hidden="true" />
                {r.label}
                <span className="sr-only">{ok ? '(done)' : '(missing)'}</span>
              </li>
            )
          })}
        </ul>

        <fieldset>
          <legend className="mb-2 text-sm font-medium text-ink">What do you want to practise first?</legend>
          <div className="grid gap-2">
            {TRACKS.map((t) => (
              <label
                key={t.value}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-2.5 transition-colors hover:border-ink-3 has-[:checked]:border-trace has-[:checked]:ring-1 has-[:checked]:ring-trace has-[:focus-visible]:ring-2"
              >
                <input
                  type="radio"
                  name="track"
                  value={t.value}
                  checked={track === t.value}
                  onChange={() => setTrack(t.value)}
                  className="size-4 accent-[var(--trace)]"
                />
                <span>
                  <span className="block font-medium">{t.label}</span>
                  <span className="block text-sm text-ink-3">{t.hint}</span>
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-sm text-ink-3">You can change this later in your profile.</p>
        </fieldset>

        <button type="submit" className={`${btn.primary} ${btn.lg} w-full`} disabled={busy}>
          {busy && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          {busy ? 'Creating account' : 'Create account'}
        </button>
        <p className="rounded-lg bg-paper-2 px-3.5 py-2.5 text-sm text-ink-2">
          Your account and progress are saved in this browser only, with no server. Sign in again from this same
          browser to pick up where you left off. Another device, a private window or clearing site data will not have them.
        </p>
      </form>
    </AuthLayout>
  )
}
