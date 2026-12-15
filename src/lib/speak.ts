/** Read-aloud using the browser's built-in voices. No key, no server. */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export const SPEEDS = [
  { label: 'Slow', rate: 0.7 },
  { label: 'Normal', rate: 0.85 },
] as const

/** Prefer a natural-sounding English voice (the "Natural", "Online" and Google ones are far clearer than the default). */
function pickVoice(): SpeechSynthesisVoice | undefined {
  const en = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  return en.find((v) => /natural|online/i.test(v.name)) ?? en.find((v) => /google/i.test(v.name)) ?? en.find((v) => v.lang === 'en-US') ?? en[0]
}

if (canSpeak) window.speechSynthesis.getVoices() // some browsers load voices lazily

export function speak(text: string, rate: number) {
  if (!canSpeak) return
  window.speechSynthesis.cancel() // never queue: the newest step wins
  // Pauses at sentence ends and around symbols make code easier to follow by ear.
  const clean = text.replace(/[`→]/g, ' ').replace(/\s*=\s*/g, ' equals ').replace(/\s+/g, ' ')
  const u = new SpeechSynthesisUtterance(clean)
  u.rate = rate
  u.lang = 'en-US'
  const v = pickVoice()
  if (v) u.voice = v
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}
