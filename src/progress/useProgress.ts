import { useEffect, useState } from 'react'
import { CHANGE_EVENT, summarize } from './store'

/** Live progress summary: re-reads when this tab or another tab writes progress. */
export function useProgress(userId: string) {
  const [summary, setSummary] = useState(() => summarize(userId))
  useEffect(() => {
    const refresh = () => setSummary(summarize(userId))
    refresh()
    window.addEventListener(CHANGE_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [userId])
  return summary
}
