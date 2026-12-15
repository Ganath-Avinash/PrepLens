export type AiResult = { ok: true; text: string } | { ok: false; message: string }

/** Ask the server function to explain the current step. Never throws: the caller shows `message` on failure. */
export async function askAi(body: { kind: 'python' | 'sql'; code: string; context: string; question?: string }): Promise<AiResult> {
  try {
    const r = await fetch('/api/explain', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout(25000) })
    const data = (await r.json().catch(() => ({}))) as { text?: string; error?: string }
    if (r.ok && data.text) return { ok: true, text: data.text }
    if (r.status === 501 || r.status === 404) return { ok: false, message: 'AI explanations are not switched on for this site yet. The step-by-step explanation above still works.' }
    return { ok: false, message: data.error ?? 'Something went wrong. Try again.' }
  } catch (e) {
    if (e instanceof DOMException && e.name === 'TimeoutError') return { ok: false, message: 'The AI took too long. Try again in a moment.' }
    return { ok: false, message: 'Could not reach the AI service. Check your connection.' }
  }
}
