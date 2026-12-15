import { useEffect, useState } from 'react'
import { CHANGE_EVENT } from './store'
import { summarizeRevision } from './revision'

/** Live revision summary: re-reads when this tab or another tab changes progress. */
export function useRevision(userId: string) {
  const [summary, setSummary] = useState(() => summarizeRevision(userId))
  useEffect(() => {
    const refresh = () => setSummary(summarizeRevision(userId))
    window.addEventListener(CHANGE_EVENT, refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener(CHANGE_EVENT, refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [userId])
  return summary
}
