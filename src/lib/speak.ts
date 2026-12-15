/** Read-aloud using the browser's built-in voices. No key, no server, works offline for most systems. */
export const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window

export function speak(text: string) {
  if (!canSpeak) return
  window.speechSynthesis.cancel() // never queue: the newest step wins
  const u = new SpeechSynthesisUtterance(text.replace(/[`→]/g, ' '))
  u.rate = 1.0
  u.lang = 'en-US'
  window.speechSynthesis.speak(u)
}

export function stopSpeaking() {
  if (canSpeak) window.speechSynthesis.cancel()
}
