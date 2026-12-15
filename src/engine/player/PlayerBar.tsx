import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react'
import type { ReactNode } from 'react'
import type { Player } from './usePlayer'

export function PlayerBar({ player, unit = 'Step' }: { player: Player; unit?: string }) {
  const { index, last, length, playing } = player
  const atEnd = index >= last
  return (
    <div className="flex items-center gap-3 rounded-xl border border-line bg-surface px-3 py-2">
      <div className="flex items-center gap-1">
        <Btn label={`Previous ${unit.toLowerCase()}`} onClick={player.prev} disabled={index === 0}>
          <ChevronLeft className="size-4" />
        </Btn>
        <Btn label={atEnd ? 'Replay' : playing ? 'Pause' : 'Play'} onClick={player.toggle} disabled={length < 2}>
          {atEnd ? <RotateCcw className="size-4" /> : playing ? <Pause className="size-4" /> : <Play className="size-4" />}
        </Btn>
        <Btn label={`Next ${unit.toLowerCase()}`} onClick={player.next} disabled={atEnd}>
          <ChevronRight className="size-4" />
        </Btn>
      </div>
      <input
        type="range"
        min={0}
        max={last}
        value={index}
        onChange={(e) => player.goTo(Number(e.target.value))}
        disabled={length < 2}
        className="h-1.5 flex-1 cursor-pointer accent-[var(--trace)] disabled:opacity-40"
        aria-label={`Scrub through ${unit.toLowerCase()}s`}
      />
      <span className="text-sm tabular-nums text-ink-3">
        {unit} {length ? index + 1 : 0} of {length}
      </span>
    </div>
  )
}

function Btn({ label, onClick, disabled, children }: { label: string; onClick: () => void; disabled?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-md text-ink-2 transition-colors hover:bg-paper-2 hover:text-ink disabled:opacity-35 disabled:hover:bg-transparent"
    >
      {children}
    </button>
  )
}
