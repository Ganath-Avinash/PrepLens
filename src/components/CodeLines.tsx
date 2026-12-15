/*
  A tiny read-only code listing with a highlighter bar on the running line.
  Good enough for demos and placeholders; the real editor will be Monaco.
*/
import { Fragment } from 'react'
import type { KeyboardEvent } from 'react'

const PY_KEYWORDS = new Set([
  'def', 'return', 'if', 'else', 'elif', 'while', 'for', 'in', 'and', 'or', 'not',
  'class', 'None', 'True', 'False', 'import', 'from', 'print', 'len', 'self',
])
const SQL_KEYWORDS = new Set([
  'SELECT', 'FROM', 'WHERE', 'ORDER', 'BY', 'GROUP', 'HAVING', 'JOIN', 'LEFT', 'ON',
  'AS', 'AND', 'OR', 'COUNT', 'AVG', 'SUM', 'LIMIT', 'INNER',
])

function tokens(line: string, lang: 'python' | 'sql') {
  // Split into words, numbers, strings and everything else, keeping all characters.
  const parts = line.match(/("[^"]*"|'[^']*'|\b\d+\b|\b\w+\b|\s+|[^\w\s])/g) ?? []
  return parts.map((p, i) => {
    let cls = ''
    if (/^["']/.test(p)) cls = 'text-[#9be3b8]'
    else if (/^\d+$/.test(p)) cls = 'text-[#ffb38a]'
    else if (lang === 'python' ? PY_KEYWORDS.has(p) : SQL_KEYWORDS.has(p.toUpperCase()))
      cls = 'text-[#9fb4ff] font-medium'
    return cls ? (
      <span key={i} className={cls}>
        {p}
      </span>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    )
  })
}

interface Props {
  code: string
  lang?: 'python' | 'sql'
  /** 1-based line to highlight. */
  activeLine?: number
  /** When set, lines become clickable (e.g. to jump to the step that runs that line). */
  onLineClick?: (line: number) => void
  className?: string
}

export function CodeLines({ code, lang = 'python', activeLine, onLineClick, className = '' }: Props) {
  const lines = code.split('\n')
  return (
    <pre className={`overflow-x-auto bg-code-bg py-3 font-mono text-[13px] leading-[1.7] text-code-ink ${className}`}>
      <code>
        {lines.map((line, i) => {
          const n = i + 1
          const active = n === activeLine
          return (
            <div
              key={n}
              className={`relative flex pr-4 ${active ? 'bg-mark text-mark-ink' : onLineClick ? 'cursor-pointer hover:bg-white/5' : ''}`}
              aria-current={active ? 'step' : undefined}
              {...(onLineClick
                ? {
                    role: 'button',
                    tabIndex: 0,
                    title: 'Jump to the step that runs this line',
                    onClick: () => onLineClick(n),
                    onKeyDown: (e: KeyboardEvent) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault()
                        onLineClick(n)
                      }
                    },
                  }
                : {})}
            >
              <span
                className={`w-10 shrink-0 select-none pr-3 text-right ${active ? 'text-mark-ink/70' : 'text-code-dim'}`}
              >
                {n}
              </span>
              <span className="whitespace-pre">{active ? line || ' ' : tokens(line, lang)}</span>
            </div>
          )
        })}
      </code>
    </pre>
  )
}
