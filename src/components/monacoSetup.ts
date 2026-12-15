/*
  Monaco is bundled with the app instead of fetched from a CDN, so the editor also works on
  networks that block CDNs. Only the editor core and the Python and SQL colourers are included,
  and CodeEditor imports this file lazily, so the playground opens at once with a plain text box
  and the full editor swaps in when it has downloaded.
*/
import Editor, { loader } from '@monaco-editor/react'
import * as monaco from 'monaco-editor/editor/editor.api'
import 'monaco-editor/languages/definitions/python/register'
import 'monaco-editor/languages/definitions/sql/register'
import EditorWorker from 'monaco-editor/editor/editor.worker?worker'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
loader.config({ monaco })

export default Editor
