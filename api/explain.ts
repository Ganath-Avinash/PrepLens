export const config = { maxDuration: 30 }
/*
  POST /api/explain  { kind: 'python' | 'sql', code: string, context: string, question?: string }
  -> { text: string }

  Runs on Vercel as a serverless function. Keys live in environment variables and never reach
  the browser. LLM_API_KEY (+ LLM_BASE_URL, LLM_MODEL) for any OpenAI-compatible provider such as Groq or xAI is used first, then GEMINI_API_KEY; ANTHROPIC_API_KEY
  is the alternative. With neither set it answers 501 so the page falls back to its built-in
  explanations.
*/
interface Req { method?: string; body?: unknown; headers: Record<string, string | string[] | undefined> }
interface Res { status: (n: number) => Res; json: (b: unknown) => void; setHeader?: (k: string, v: string) => void }

const MAX_CODE = 4000
const MAX_CONTEXT = 1500
const MAX_QUESTION = 300

// Best-effort limit per server instance: 20 requests a minute per visitor.
const hits = new Map<string, number[]>()
function limited(ip: string): boolean {
  const now = Date.now()
  // Drop visitors who have been quiet for a minute, so the map cannot grow without bound.
  if (hits.size > 500) for (const [k, v] of hits) if (now - v[v.length - 1] > 60_000) hits.delete(k)
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  return recent.length > 20
}

const SYSTEM = `You are a patient tutor inside a tool that animates how Python and SQL programs run, for students learning data structures and databases.
Explain what is happening at the CURRENT step in plain English, in at most 3 short sentences. Name the variable values involved. If the student asked a question, answer it directly first.
No markdown, no code blocks, no greetings. Do not repeat the whole program.`

let cached: { names: string[]; at: number } | null = null

/** Gemini model names change and busy ones answer 503, so list what this key can use, newest plain Flash first, Flash-Lite last. */
async function geminiModels(key: string): Promise<string[]> {
  if (process.env.GEMINI_MODEL) return [process.env.GEMINI_MODEL]
  if (cached && Date.now() - cached.at < 3_600_000) return cached.names
  const r = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200', { headers: { 'x-goog-api-key': key }, signal: AbortSignal.timeout(6000) })
  if (!r.ok) throw new Error(`models ${r.status}`)
  const data = (await r.json()) as { models?: { name: string; supportedGenerationMethods?: string[] }[] }
  const ok = (data.models ?? []).filter((m) => m.supportedGenerationMethods?.includes('generateContent')).map((m) => m.name.replace('models/', ''))
  const version = (n: string) => Number(/gemini-(\d+(?:\.\d+)?)/.exec(n)?.[1] ?? 0)
  const newest = (xs: string[]) => xs.sort((a, b) => version(b) - version(a))
  const plain = newest(ok.filter((n) => /^gemini-[\d.]+-flash$/.test(n)))
  const lite = newest(ok.filter((n) => /^gemini-[\d.]+-flash-lite$/.test(n)))
  const names = [...plain.slice(0, 3), ...lite.slice(0, 2)]
  if (!names.length) throw new Error('no model')
  cached = { names, at: Date.now() }
  return names
}

/** Log what the provider said (never the key) so a bad key or model name shows up in Vercel's runtime logs. */
async function fail(res: Res, provider: string, r: Response) {
  const body = (await r.text().catch(() => '')).slice(0, 300)
  console.error(`explain: ${provider} answered ${r.status}: ${body}`)
  const hint = r.status === 400 || r.status === 401 || r.status === 403 ? ' The server key looks invalid.' : r.status === 404 ? ' The model name was not found.' : r.status === 429 ? ' The free limit was reached.' : ''
  return res.status(502).json({ error: `The AI service (${provider}) answered ${r.status}.${hint}` })
}

export default async function handler(req: Req, res: Res) {
  res.setHeader?.('Cache-Control', 'no-store')
  res.setHeader?.('X-Content-Type-Options', 'nosniff')
  if (req.method !== 'POST') return res.status(405).json({ error: 'Use POST.' })
  const llmKey = process.env.LLM_API_KEY // any OpenAI-compatible provider: Groq, xAI (Grok), OpenRouter...
  const gemini = process.env.GEMINI_API_KEY
  const anthropic = process.env.ANTHROPIC_API_KEY
  if (!llmKey && !gemini && !anthropic) return res.status(501).json({ error: 'AI explanations are not set up on this deployment.' })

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
    let text = ''
    if (llmKey) {
      const base = (process.env.LLM_BASE_URL ?? 'https://api.groq.com/openai/v1').replace(/\/$/, '')
      const call = (model: string) =>
        fetch(`${base}/chat/completions`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', authorization: `Bearer ${llmKey}` },
          signal: AbortSignal.timeout(12000),
          body: JSON.stringify({ model, max_tokens: 800, messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: user }] }),
        })
      let chosen = process.env.LLM_MODEL ?? 'llama-3.3-70b-versatile'
      let r = await call(chosen)
      if ((r.status === 404 || r.status === 400) && !process.env.LLM_MODEL) {
        // The default name may be retired: ask the provider what it offers and try its chat models in order of preference.
        const list = await fetch(`${base}/models`, { headers: { authorization: `Bearer ${llmKey}` }, signal: AbortSignal.timeout(6000) }).catch(() => null)
        const ids = list?.ok ? (((await list.json()) as { data?: { id: string }[] }).data ?? []).map((m) => m.id) : []
        const chat = ids.filter((id) => !/whisper|guard|tts|orpheus|playai|allam|embed|vision|image|audio|moderation|prompt|safeguard|transcribe/i.test(id))
        const rank = (id: string) => {
          const order = [/llama.*(8b|instant)/i, /gpt-oss-20b/i, /llama/i, /qwen/i, /gemma/i, /kimi/i, /deepseek/i, /grok/i, /gpt-oss/i]
          const i = order.findIndex((re) => re.test(id))
          return i === -1 ? order.length : i
        }
        for (const id of [...chat].sort((x, y) => rank(x) - rank(y)).slice(0, 4)) {
          chosen = id
          r = await call(id)
          if (r.ok || ![400, 404, 429, 503].includes(r.status)) break // terms-not-accepted or gone models answer 400/404: try the next
        }
      }
      if (!r.ok) return fail(res, new URL(base).hostname, r)
      let data = (await r.json()) as { choices?: { message?: { content?: string } }[] }
      text = (data.choices?.[0]?.message?.content ?? '').trim()
      if (!text) {
        // Reasoning models sometimes spend the whole budget thinking and answer nothing: ask once more.
        const again = await call(chosen)
        if (again.ok) {
          data = (await again.json()) as typeof data
          text = (data.choices?.[0]?.message?.content ?? '').trim()
        }
      }
    } else if (gemini) {
      let last: Response | null = null
      for (const model of await geminiModels(gemini)) {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', 'x-goog-api-key': gemini },
          signal: AbortSignal.timeout(8000),
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM }] },
            contents: [{ role: 'user', parts: [{ text: user }] }],
            generationConfig: { maxOutputTokens: 600 },
          }),
        }).catch(() => null)
        if (!r) continue // timed out: try the next model
        if (!r.ok) {
          last = r
          if ([404, 429, 500, 503].includes(r.status)) continue // busy or gone: try the next model
          return fail(res, 'gemini', r)
        }
        const data = (await r.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
        text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim()
        if (text) break
      }
      if (!text && last) return fail(res, 'gemini', last)
    } else {
      const r = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-api-key': anthropic!, 'anthropic-version': '2023-06-01' },
        body: JSON.stringify({ model: 'claude-haiku-5-5', max_tokens: 300, system: SYSTEM, messages: [{ role: 'user', content: user }] }),
      })
      if (!r.ok) return fail(res, 'anthropic', r)
      const data = (await r.json()) as { content?: { type: string; text?: string }[] }
      text = (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('').trim()
    }
    if (!text) return res.status(502).json({ error: 'The AI service returned nothing. Try again.' })
    return res.status(200).json({ text })
  } catch {
    return res.status(502).json({ error: 'Could not reach the AI service.' })
  }
}
