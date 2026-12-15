import { useId, useState } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { field } from '../../components/ui'

/* ---------------- Validation rules ---------------- */

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const passwordRules = [
  { id: 'len', label: 'At least 8 characters', test: (p: string) => p.length >= 8 },
  { id: 'letter', label: 'A letter', test: (p: string) => /[a-z]/i.test(p) },
  { id: 'digit', label: 'A number', test: (p: string) => /\d/.test(p) },
]

export function validateEmail(v: string) {
  if (!v.trim()) return 'Enter your email address.'
  if (!EMAIL_RE.test(v.trim())) return 'Enter an email like name@college.edu.'
  return ''
}

/* ---------------- Inputs ---------------- */

interface FieldProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: ReactNode
  trailing?: ReactNode
}

export function TextField({ label, error, hint, trailing, id, ...input }: FieldProps) {
  const auto = useId()
  const inputId = id ?? auto
  const errId = `${inputId}-err`
  const hintId = `${inputId}-hint`
  return (
    <div>
      <label htmlFor={inputId} className="mb-1.5 block text-sm font-medium text-ink">
        {label}
      </label>
      <div className="relative">
        <input
          id={inputId}
          aria-invalid={!!error}
          aria-describedby={[error && errId, hint && hintId].filter(Boolean).join(' ') || undefined}
          className={`${field} ${trailing ? 'pr-11' : ''}`}
          {...input}
        />
        {trailing && <div className="absolute inset-y-0 right-1 flex items-center">{trailing}</div>}
      </div>
      {error && (
        <p id={errId} className="mt-1.5 flex items-start gap-1.5 text-sm text-drop">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
      {hint && !error && (
        <div id={hintId} className="mt-1.5 text-sm text-ink-3">
          {hint}
        </div>
      )}
    </div>
  )
}

export function PasswordField(props: Omit<FieldProps, 'type' | 'trailing'>) {
  const [shown, setShown] = useState(false)
  return (
    <TextField
      {...props}
      type={shown ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          onClick={() => setShown((s) => !s)}
          className="grid size-9 place-items-center rounded-md text-ink-3 hover:text-ink"
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-pressed={shown}
        >
          {shown ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
        </button>
      }
    />
  )
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="flex items-start gap-2 rounded-lg border border-drop/40 bg-drop/8 px-3.5 py-3 text-sm text-ink">
      <AlertCircle className="mt-0.5 size-4 shrink-0 text-drop" aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}
