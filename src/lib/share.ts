/** Share a program as a link: the code travels in the URL, so there is no server and no account. */
export function encodeCode(code: string): string {
  return btoa(unescape(encodeURIComponent(code))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

export function decodeCode(s: string | null): string | null {
  if (!s || s.length > 20000) return null // a shared program is a few lines, so refuse absurd links
  try {
    return decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))))
  } catch {
    return null
  }
}

export async function copyShareLink(path: string, code: string): Promise<boolean> {
  const url = `${location.origin}${path}${path.includes('?') ? '&' : '?'}code=${encodeCode(code)}`
  try {
    await navigator.clipboard.writeText(url)
    return true
  } catch {
    return false
  }
}
