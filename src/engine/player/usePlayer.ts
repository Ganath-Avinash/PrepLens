import { useCallback, useEffect, useState } from 'react'

/**
 * Step Player state shared by every explainer (SQL stages now, Python steps next).
 * The screen is a pure function of `index`, so back, forward and scrubbing never desync.
 */
export function usePlayer(length: number, intervalMs = 1600) {
  const [state, setState] = useState({ i: 0, playing: false })
  const last = Math.max(0, length - 1)
  const index = Math.min(state.i, last)
  const playing = state.playing && index < last

  useEffect(() => {
    if (!playing) return
    const t = window.setTimeout(() => setState((s) => ({ ...s, i: Math.min(s.i + 1, last) })), intervalMs)
    return () => window.clearTimeout(t)
  }, [playing, index, last, intervalMs])

  const goTo = useCallback((n: number) => setState({ i: Math.max(0, Math.min(last, n)), playing: false }), [last])
  const next = useCallback(() => goTo(index + 1), [goTo, index])
  const prev = useCallback(() => goTo(index - 1), [goTo, index])
  const toggle = useCallback(
    () => setState((s) => (index >= last ? { i: 0, playing: true } : { i: index, playing: !s.playing })),
    [index, last],
  )
  const reset = useCallback(() => setState({ i: 0, playing: false }), [])

  // Arrow keys step, space plays, unless the user is typing somewhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      if (el && (/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(el.tagName) || el.isContentEditable)) return
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === 'ArrowRight') next()
      else if (e.key === 'ArrowLeft') prev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev])

  return { index, last, length, playing, goTo, next, prev, toggle, reset }
}

export type Player = ReturnType<typeof usePlayer>
