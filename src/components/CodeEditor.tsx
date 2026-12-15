import { Suspense, forwardRef, lazy, useImperativeHandle, useRef } from 'react'
import type { OnMount } from '@monaco-editor/react'
import { useTheme } from '../lib/theme'

const Editor = lazy(() => import('./monacoSetup'))

export interface CodeEditorHandle {
  insert: (text: string) => void
  focus: () => void
}

interface Props {
  value: string
  onChange: (v: string) => void
  language: 'python' | 'sql'
  onRun?: () => void
  /** Lines to show without scrolling. */
  lines?: number
  label: string
}

/**
 * Monaco editor (syntax colours, auto-indent, bracket matching) in the app's own code colours.
 * Monaco is bundled with the playground screens (see monacoSetup.ts). Until it starts (or if it cannot), a plain
 * textarea bound to the same value is shown, so typing always works.
 */
export const CodeEditor = forwardRef<CodeEditorHandle, Props>(function CodeEditor({ value, onChange, language, onRun, lines = 14, label }, ref) {
  const { theme } = useTheme()
  const monacoEditor = useRef<Parameters<OnMount>[0] | null>(null)
  const runRef = useRef(onRun)
  runRef.current = onRun
  const fallback = useRef<HTMLTextAreaElement>(null)

  useImperativeHandle(ref, () => ({
    insert: (text) => {
      const ed = monacoEditor.current
      if (ed) {
        ed.trigger('keyboard', 'type', { text })
        ed.focus()
      } else onChange(value + text)
    },
    focus: () => (monacoEditor.current ? monacoEditor.current.focus() : fallback.current?.focus()),
  }))

  const plain = (
    <textarea
      ref={fallback}
      aria-label={label}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      spellCheck={false}
      className="block size-full resize-none bg-code-bg px-4 py-3 font-mono text-[13px] leading-[1.7] text-code-ink caret-mark focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-mark/60"
    />
  )

  const height = Math.max(lines, value.split('\n').length + 1) * 22 + 24

  return (
    <div style={{ height: Math.min(height, 560) }} className="bg-code-bg">
      <Suspense fallback={plain}>
        <Editor
          value={value}
          language={language}
          theme="ypb"
          onChange={(v) => onChange(v ?? '')}
          beforeMount={(monaco) => {
            const bg = theme === 'dark' ? '#0a1220' : '#152238'
            monaco.editor.defineTheme('ypb', {
              base: 'vs-dark',
              inherit: true,
              rules: [
                { token: 'keyword', foreground: '9fb4ff' },
                { token: 'string', foreground: '9be3b8' },
                { token: 'number', foreground: 'ffb38a' },
                { token: 'comment', foreground: '6f7c95' },
              ],
              colors: {
                'editor.background': bg,
                'editorGutter.background': bg,
                'editor.lineHighlightBackground': '#ffffff0d',
                'editorLineNumber.foreground': '#6f7c95',
                'editorCursor.foreground': '#ffd43b',
              },
            })
          }}
          onMount={(ed, monaco) => {
            monacoEditor.current = ed
            ed.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runRef.current?.())
          }}
          loading={plain}
          options={{
            fontFamily: "'JetBrains Mono', ui-monospace, monospace",
            fontSize: 13,
            lineHeight: 22,
            fontLigatures: false,
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            tabSize: 4,
            insertSpaces: true,
            automaticLayout: true,
            padding: { top: 12, bottom: 12 },
            renderLineHighlight: 'line',
            overviewRulerLanes: 0,
            ariaLabel: label,
            wordWrap: 'on',
            scrollbar: { alwaysConsumeMouseWheel: false },
          }}
        />
      </Suspense>
    </div>
  )
})
