import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { usePlan } from '../../lib/plans'
import { PageHeader } from './AppShell'
import { btn, field } from '../../components/ui'
import { isGuest, useAuth } from '../../lib/auth'
import type { Track } from '../../lib/auth'
import { TextField } from '../auth/fields'
import { useProgress } from '../../progress/useProgress'
import { RecentActivity, ResetProgress, StatsGrid } from '../../progress/widgets'

function ProgressPanel({ userId }: { userId: string }) {
  const progress = useProgress(userId)
  return (
    <section aria-labelledby="profile-stats" className="flex max-w-3xl flex-col gap-5 px-5 pb-10 sm:px-8">
      <h2 id="profile-stats" className="border-t border-line pt-7 text-xl font-semibold">Your stats</h2>
      <StatsGrid p={progress} />
      <RecentActivity p={progress} limit={10} />
      <ResetProgress userId={userId} />
    </section>
  )
}

export default function Profile() {
  const { user, updateProfile } = useAuth()
  const [name, setName] = useState(user?.name ?? '')
  const [track, setTrack] = useState<Track>(user?.track ?? 'both')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  if (!user) return null

  if (isGuest(user)) {
    return (
      <>
        <PageHeader title="Profile" />
        <div className="max-w-xl px-5 py-8 sm:px-8">
          <p className="text-lg text-ink-2">You are using a guest session. Your progress stays in this browser until you leave the guest session. Create an account to keep it.</p>
          <Link to="/signup" className={`${btn.primary} mt-5`}>Create a free account</Link>
        </div>
        <ProgressPanel userId={user.id} />
      </>
    )
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (name.trim().length < 2) {
      setError('Enter your name (at least 2 characters).')
      setSaved(false)
      return
    }
    setError('')
    updateProfile({ name: name.trim(), track })
    setSaved(true)
  }

  return (
    <>
      <PageHeader title="Profile" description="Your details and learning preferences." />
      <PlanBadgeRow />
      <form onSubmit={onSubmit} noValidate className="flex max-w-xl flex-col gap-5 px-5 py-8 sm:px-8">
        <TextField label="Name" value={name} onChange={(e) => { setName(e.target.value); setSaved(false) }} error={error} autoComplete="name" />
        <TextField label="Email" value={user.email} readOnly disabled hint="Email cannot be changed in this demo." />
        <div>
          <label htmlFor="profile-track" className="mb-1.5 block text-sm font-medium">Focus</label>
          <select
            id="profile-track"
            value={track}
            onChange={(e) => { setTrack(e.target.value as Track); setSaved(false) }}
            className={field}
          >
            <option value="python">Python and DSA</option>
            <option value="sql">SQL</option>
            <option value="both">Both</option>
          </select>
          <p className="mt-1.5 text-sm text-ink-3">Used to suggest your next lesson on the dashboard.</p>
        </div>
        <div className="flex items-center gap-4">
          <button type="submit" className={btn.primary}>Save changes</button>
          {saved && <p role="status" className="text-sm text-keep">Changes saved.</p>}
        </div>
        <p className="border-t border-line pt-5 text-sm text-ink-3">
          Member since {new Date(user.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })}
        </p>
      </form>
      <ProgressPanel userId={user.id} />
    </>
  )
}

function PlanBadgeRow() {
  const { name, plan } = usePlan()
  return (
    <div className="px-5 pt-5 sm:px-8">
      <p className="inline-flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-[15px]">
        <span className="text-ink-3">Your plan</span>
        <span className="font-semibold">{name}</span>
        {plan !== 'pro' && <Link to="/#plans" className="text-trace hover:underline">Compare plans</Link>}
      </p>
    </div>
  )
}
