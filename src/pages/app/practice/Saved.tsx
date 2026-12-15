import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Check, ExternalLink, Link2, Pencil, Search, Trash2 } from 'lucide-react'
import { PageHeader } from '../AppShell'
import { btn, field } from '../../../components/ui'
import { Segmented } from '../../../components/Segmented'
import { PLAYGROUND } from '../../../data/catalog'
import type { LessonTrack } from '../../../data/lessons'
import { useAuth } from '../../../lib/auth'
import { copyShareLink, encodeCode } from '../../../lib/share'
import { CHANGE_EVENT } from '../../../progress/store'
import { deleteRun, getSaved, renameRun } from '../../../progress/saved'
import type { SavedRun } from '../../../progress/saved'

export default function Saved() {
  const { user } = useAuth()
  if (!user) return null
  return <SavedFor userId={user.id} />
}

function useSaved(userId: string) {
  const [runs, setRuns] = useState(() => getSaved(userId))
  useEffect(() => {
    const refresh = () => setRuns(getSaved(userId))
    window.addEventListener(CHANGE_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [userId])
  return runs
}

function SavedFor({ userId }: { userId: string }) {
  const runs = useSaved(userId)
  const [q, setQ] = useState('')
  const [track, setTrack] = useState<LessonTrack | 'all'>('all')
  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase()
    return runs.filter((r) => (track === 'all' || r.track === track) && (!needle || `${r.name} ${r.code}`.toLowerCase().includes(needle)))
  }, [runs, q, track])

  return (
    <>
      <PageHeader
        title="Saved"
        description="Programs and queries you saved from the playgrounds. Open one to keep working, or copy a share link."
      />
      <div className="flex flex-col gap-5 px-5 py-6 sm:px-8">
        {runs.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[16rem] flex-1">
              <Search className="pointer-events-none absolute left-3.5 z-10 top-1/2 size-4 -translate-y-1/2 text-ink-3" aria-hidden="true" />
              <label htmlFor="saved-q" className="sr-only">Search saved runs</label>
              <input id="saved-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name or code" className={`${field} pl-10`} />
            </div>
            <Segmented label="Track" value={track} onChange={setTrack} options={[{ value: 'all', label: 'All' }, { value: 'python', label: 'Python' }, { value: 'sql', label: 'SQL' }]} />
          </div>
        )}

        {runs.length === 0 ? (
          <section className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-ink-3/50 bg-surface p-6">
            <Bookmark className="size-5 text-ink-3" aria-hidden="true" />
            <p className="font-semibold">Nothing saved yet.</p>
            <p className="max-w-[60ch] text-ink-2">In either playground, press Save next to Share to keep a program or query here with a name.</p>
            <div className="flex flex-wrap gap-2">
              <Link to={PLAYGROUND.python} className={btn.outline}>Open the DSA playground</Link>
              <Link to={PLAYGROUND.sql} className={btn.outline}>Open the SQL playground</Link>
            </div>
          </section>
        ) : shown.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink-3/50 bg-surface px-6 py-10 text-center text-ink-2">Nothing matches that search.</p>
        ) : (
          <ul className="grid gap-4 lg:grid-cols-2">
            {shown.map((r) => (
              <li key={r.id}>
                <RunCard run={r} userId={userId} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  )
}

function RunCard({ run, userId }: { run: SavedRun; userId: string }) {
  const [editing, setEditing] = useState(false)
  const [name, setName] = useState(run.name)
  const [copied, setCopied] = useState<'idle' | 'ok' | 'fail'>('idle')
  const [confirm, setConfirm] = useState(false)
  const path = PLAYGROUND[run.track]
  const lines = run.code.split('\n')

  return (
    <article className="flex h-full flex-col rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        {editing ? (
          <form
            className="flex flex-1 gap-2"
            onSubmit={(e) => {
              e.preventDefault()
              renameRun(userId, run.id, name)
              setEditing(false)
            }}
          >
            <label htmlFor={`name-${run.id}`} className="sr-only">Name</label>
            <input id={`name-${run.id}`} autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={60} className={field} />
            <button type="submit" className={btn.outline}>Done</button>
          </form>
        ) : (
          <div className="min-w-0">
            <h2 className="truncate font-semibold">{run.name}</h2>
            <p className="text-xs text-ink-3">
              {run.track === 'python' ? 'Python' : 'SQL'} · saved {new Date(run.savedAt).toLocaleString(undefined, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}
            </p>
          </div>
        )}
        {!editing && (
          <button type="button" onClick={() => setEditing(true)} className="grid size-8 shrink-0 place-items-center rounded-lg text-ink-3 hover:bg-paper-2 hover:text-ink" aria-label={`Rename ${run.name}`}>
            <Pencil className="size-4" />
          </button>
        )}
      </div>
      <pre className="mt-3 max-h-36 flex-1 overflow-hidden rounded-lg bg-code-bg px-3 py-2 font-mono text-[13px] leading-relaxed text-code-ink">
        {lines.slice(0, 6).join('\n')}
        {lines.length > 6 && <span className="text-code-dim">{`\n… ${lines.length - 6} more lines`}</span>}
      </pre>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <Link to={`${path}?code=${encodeCode(run.code)}`} className={btn.primary}>
          <ExternalLink className="size-4" aria-hidden="true" /> Open
        </Link>
        <button
          type="button"
          className={btn.outline}
          onClick={async () => {
            setCopied((await copyShareLink(path, run.code)) ? 'ok' : 'fail')
            setTimeout(() => setCopied('idle'), 2000)
          }}
        >
          {copied === 'ok' ? <Check className="size-4" aria-hidden="true" /> : <Link2 className="size-4" aria-hidden="true" />}
          {copied === 'ok' ? 'Link copied' : copied === 'fail' ? 'Copy failed' : 'Share'}
        </button>
        <span className="flex-1" />
        {confirm ? (
          <>
            <span className="text-sm text-ink-2">Delete?</span>
            <button type="button" className={`${btn.ghost} text-drop`} onClick={() => deleteRun(userId, run.id)}>Delete</button>
            <button type="button" className={btn.ghost} onClick={() => setConfirm(false)}>Keep</button>
          </>
        ) : (
          <button type="button" onClick={() => setConfirm(true)} className="grid size-9 place-items-center rounded-lg text-ink-3 hover:bg-paper-2 hover:text-drop" aria-label={`Delete ${run.name}`}>
            <Trash2 className="size-4" />
          </button>
        )}
      </div>
    </article>
  )
}
