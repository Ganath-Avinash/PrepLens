import { Component } from 'react'
import type { ReactNode } from 'react'
import { AlertCircle, Loader2 } from 'lucide-react'
import { btn } from './ui'

/** Shown while a screen's code is downloading. */
export function PageLoading() {
  return (
    <div role="status" className="flex items-center gap-2 px-5 py-16 text-sm text-ink-3 sm:px-8">
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      Loading…
    </div>
  )
}

/**
 * Catches a screen that fails to load or crashes (for example a lost connection, or an old tab
 * asking for files from a previous deploy) and offers a reload instead of a blank page.
 */
export class PageErrorBoundary extends Component<{ children: ReactNode; resetKey?: string }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidUpdate(prev: { resetKey?: string }) {
    if (this.state.failed && prev.resetKey !== this.props.resetKey) this.setState({ failed: false })
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="px-5 py-16 sm:px-8">
        <div role="alert" className="flex max-w-lg items-start gap-2 rounded-lg border border-drop/40 bg-drop/8 px-3.5 py-3 text-sm text-ink">
          <AlertCircle className="mt-0.5 size-4 shrink-0 text-drop" aria-hidden="true" />
          <span>This page could not load. Check your internet connection, then reload.</span>
        </div>
        <button type="button" className={`${btn.primary} mt-4`} onClick={() => window.location.reload()}>
          Reload the page
        </button>
      </div>
    )
  }
}
