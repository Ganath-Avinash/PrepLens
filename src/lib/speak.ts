/** Read-aloud using the browser's built-in voices. No key, no server. */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export const SPEEDS = [
  { label: 'Natural', rate: 0.95 },
  { label: 'Slow', rate: 0.8 },
] as const

/** Turns code symbols into words so it sounds like a person explaining, not a machine reading punctuation. */
function spoken(text: string): string {
  return text
    .replace(/[`→]/g, ' ')
    .replace(/<=/g, ' is at most ')
    .replace(/>=/g, ' is at least ')
    .replace(/==/g, ' is equal to ')
    .replace(/!=/g, ' is not equal to ')
    .replace(/\/\//g, ' divided by, rounded down, ')
    .replace(/\s\+\s/g, ' plus ')
    .replace(/\s-\s/g, ' minus ')
    .replace(/\s\*\s/g, ' times ')
    .replace(/\s=\s/g, ' becomes ')
    .replace(/\s<\s/g, ' is less than ')
    .replace(/\s>\s/g, ' is greater than ')
    .replace(/[(){}\[\]]/g, ' ')
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\.\s/g, '.  ')
    .trim()
}

/** Prefer a natural-sounding English voice (the "Natural", "Online" and Google ones are far clearer than the default). */
function pickVoice(): SpeechSynthesisVoice | undefined {
  const en = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'))
  return en.find((v) => /natural|online/i.test(v.name)) ?? en.find((v) => /google|samantha|aria|jenny|zira/i.test(v.name)) ?? en.find((v) => v.lang === 'en-US') ?? en[0]
}

if (canSpeak) window.speechSynthesis.getVoices() // some browsers load voices lazily

export function speak(text: string, rate: number) {
  if (!canSpeak) return
  window.speechSynthesis.cancel() // never queue: the newest step wins
  const clean = spoken(text)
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
