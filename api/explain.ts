/*
  POST /api/explain  { kind: 'python' | 'sql', code: string, context: string, question?: string }
  -> { text: string }

  Runs on Vercel as a serverless function. The Anthropic key lives in the ANTHROPIC_API_KEY
  environment variable and never reaches the browser. Without the key it answers 501 so the
  page can fall back to its built-in explanations.
*/
interface Req { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined> }
interface Res { status: (n: number) => Res; json: (b: unknown) => void }

const MAX_CODE = 4000
const MAX_CONTEXT = 1500
const MAX_QUESTION = 300

// Best-effort limit per server instance: 20 requests a minute per visitor.
const hits = new Map<string, number[]>()
function limited(ip: string): boolean {
  const now = Date.now()
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 20
}

const SYSTEM = `You are a patient tutor inside a tool that animates how Python and SQL programs run, for students learning data structures and databases.
Explain what is happening at the CURRENT step in plain English, in at most 3 short sentences. Name the variable values involved. If the student asked a question, answer it directly first.
No markdown, no code blocks, no greetings. Do not repeat the whole program.`

export default async function handler(req: Req, res: Res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' })
  const key = process.env.ANTHROPIC_API_KEY
  if (!key) return res.status(501).json({ error: 'AI explanations are not set up on this deployment.' })

  const ip = String(req.headers['x-forwarded-for'] ?? 'unknown').split(',')[0].trim()
  if (limited(ip)) return res.status(429).json({ error: 'Too many requests. Wait a minute and try again.' })

  const b = (req.body ?? {}) as Record<string, unknown>
  const kind = b.kind === 'sql' ? 'SQL' : 'Python'
  const code = typeof b.code === 'string' ? b.code.slice(0, MAX_CODE) : ''
  const context = typeof b.context === 'string' ? b.context.slice(0, MAX_CONTEXT) : ''
  const question = typeof b.question === 'string' ? b.question.slice(0, MAX_QUESTION) : ''
  if (!code) return res.status(400).json({ error: 'No code was sent.' })

  const user = `${kind} program:\n${code}\n\nCurrent step:\n${context}${question ? `\n\nStudent question: ${question}` : ''}`
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, system: SYSTEM, messages: [{ role: 'user', content: user }] }),
    })
    if (!r.ok) return res.status(502).json({ error: 'The AI service did not answer. Try again.' })
    const data = (await r.json()) as { content?: { type: string; text?: string }[] }
    const text = (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('').trim()
    return res.status(200).json({ text })
  } catch {
    return res.status(502).json({ error: 'Could not reach the AI service.' })
  }
}
