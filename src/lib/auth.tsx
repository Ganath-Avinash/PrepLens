/*
  Browser-only authentication.

  Accounts, the signed-in session and progress all live in this browser's
  localStorage, so the app works as a static site with no backend and no paid
  service. Passwords are salted and SHA-256 hashed before they are stored, but
  this is still NOT real security and accounts do not follow you to another
  browser or device. Swap the functions in `api` for real calls when a backend
  exists; the rest of the app only talks to useAuth().
*/
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export interface User {
  id: string
  name: string
  email: string
  track: Track
  createdAt: string
  /** Missing means a free account. Guests are not stored users. */
  plan?: 'free' | 'pro'
}

export type Track = 'python' | 'sql' | 'both'

interface StoredUser extends User {
  passwordHash: string
  /** Missing on accounts made before salting; those are upgraded on their next sign in. */
  salt?: string
}

const USERS_KEY = 'ypb-users'
const SESSION_KEY = 'ypb-session'
const GUEST_ID = 'guest'
// Progress keys written by src/progress/store.ts, repeated here so auth stays free of lesson data.
const progressKeys = (id: string) => [`ypb-stats-${id}`, `ypb-progress-${id}`, `ypb-review-${id}`, `ypb-saved-${id}`, `ypb-interview-${id}`]
const PROGRESS_EVENT = 'ypb-progress-change'

const guestUser: User = {
  id: GUEST_ID,
  name: 'Guest',
  email: '',
  track: 'both',
  createdAt: new Date(0).toISOString(),
}

export class AuthError extends Error {
  field: 'email' | 'password' | 'form'
  constructor(field: 'email' | 'password' | 'form', message: string) {
    super(message)
    this.field = field
  }
}

/* ---------- storage that never crashes the app ---------- */

const STORAGE_BLOCKED =
  'Your browser is blocking site storage (private mode or strict cookie settings), so the account cannot be saved. Allow storage for this site, or continue as a guest.'

const store = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value)
    } catch {
      throw new AuthError('form', STORAGE_BLOCKED)
    }
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key)
    } catch {
      /* nothing to remove if storage is blocked */
    }
  },
}

/* ---------- hashing and ids (with fallbacks for non-HTTPS pages, where crypto.subtle is missing) ---------- */

const hex = (bytes: Uint8Array) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')

/** Plain SHA-256, used only when crypto.subtle is unavailable (e.g. the dev server opened over a LAN IP). */
function sha256Fallback(text: string): string {
  const K = Array.from({ length: 64 }, (_, i) => {
    let n = 2
    for (let found = -1; ; n++) {
      let prime = true
      for (let d = 2; d * d <= n; d++) if (n % d === 0) { prime = false; break }
      if (prime && ++found === i) break
    }
    return (Math.cbrt(n) * 2 ** 32) | 0
  })
  const H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]
  const msg = new TextEncoder().encode(text)
  const len = ((msg.length + 9 + 63) >> 6) << 6
  const buf = new Uint8Array(len)
  buf.set(msg)
  buf[msg.length] = 0x80
  const view = new DataView(buf.buffer)
  view.setUint32(len - 4, msg.length * 8)
  view.setUint32(len - 8, Math.floor((msg.length * 8) / 2 ** 32))
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n))
  const w = new Array<number>(64)
  for (let off = 0; off < len; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4)
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0
    }
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const t1 = (h + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0
      h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0
    }
    ;[a, b, c, d, e, f, g, h].forEach((v, i) => (H[i] = (H[i] + v) | 0))
  }
  const out = new Uint8Array(32)
  const outView = new DataView(out.buffer)
  H.forEach((v, i) => outView.setUint32(i * 4, v))
  return hex(out)
}

async function sha256(text: string): Promise<string> {
  if (globalThis.crypto?.subtle) {
    return hex(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))))
  }
  return sha256Fallback(text)
}

function randomHex(bytes: number) {
  const out = new Uint8Array(bytes)
  if (typeof globalThis.crypto?.getRandomValues === 'function') crypto.getRandomValues(out)
  else for (let i = 0; i < bytes; i++) out[i] = Math.floor(Math.random() * 256)
  return hex(out)
}

const newId = () => (typeof globalThis.crypto?.randomUUID === 'function' ? crypto.randomUUID() : randomHex(16))
const hashPassword = (password: string, salt?: string) => sha256(salt ? `${salt}:${password}` : password)

/* ---------- users and session ---------- */

function readUsers(): StoredUser[] {
  try {
    const parsed: unknown = JSON.parse(store.get(USERS_KEY) ?? '[]')
    return Array.isArray(parsed) ? (parsed as StoredUser[]).filter((u) => u && typeof u.id === 'string') : []
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  store.set(USERS_KEY, JSON.stringify(users))
}

function strip({ passwordHash: _hash, salt: _salt, ...user }: StoredUser): User {
  return user
}

function readSession(): User | null {
  const id = store.get(SESSION_KEY)
  if (!id) return null
  if (id === GUEST_ID) return guestUser
  const found = readUsers().find((u) => u.id === id)
  return found ? strip(found) : null
}

/** Guest progress is kept until the guest session ends; signing up carries it over to the new account. */
function moveGuestProgress(toId: string | null) {
  const from = progressKeys(GUEST_ID)
  const to = toId ? progressKeys(toId) : []
  from.forEach((key, i) => {
    const value = store.get(key)
    if (value && to[i] && !store.get(to[i])) {
      try {
        localStorage.setItem(to[i], value)
      } catch {
        /* progress is a nice-to-have */
      }
    }
    store.remove(key)
  })
  window.dispatchEvent(new Event(PROGRESS_EVENT))
}

/** Two ready-made accounts so every plan can be tried without signing up. Created on first sign in. */
export const DEMO_ACCOUNTS = [
  { id: 'demo-student', plan: 'free' as const, name: 'Student Demo', email: 'student@preplens.demo', password: 'Student@123' },
  { id: 'demo-pro', plan: 'pro' as const, name: 'Pro Demo', email: 'pro@preplens.demo', password: 'ProUser@123' },
]

async function seedDemoAccounts() {
  const users = readUsers()
  let changed = false
  for (const d of DEMO_ACCOUNTS) {
    const at = users.findIndex((u) => u.id === d.id)
    if (at >= 0 && users[at].email === d.email) continue
    if (at >= 0) users.splice(at, 1) // renamed demo email: rebuild the account
    const salt = randomHex(16)
    users.push({
      id: d.id,
      name: d.name,
      email: d.email,
      track: 'both',
      plan: d.plan,
      createdAt: new Date().toISOString(),
      salt,
      passwordHash: await hashPassword(d.password, salt),
    })
    changed = true
  }
  if (changed) writeUsers(users)
}

const api = {
  async signUp(input: { name: string; email: string; password: string; track: Track }) {
    const email = input.email.trim().toLowerCase()
    await seedDemoAccounts()
    const users = readUsers()
    if (users.some((u) => u.email === email)) {
      throw new AuthError('email', 'An account with this email already exists in this browser. Sign in instead.')
    }
    const salt = randomHex(16)
    const user: StoredUser = {
      id: newId(),
      name: input.name.trim(),
      email,
      track: input.track,
      createdAt: new Date().toISOString(),
      salt,
      passwordHash: await hashPassword(input.password, salt),
    }
    writeUsers([...users, user])
    const wasGuest = store.get(SESSION_KEY) === GUEST_ID
    store.set(SESSION_KEY, user.id)
    if (wasGuest) moveGuestProgress(user.id)
    return strip(user)
  },

  async signIn(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase()
    await seedDemoAccounts()
    const users = readUsers()
    const user = users.find((u) => u.email === email)
    // Same message for both cases so the form does not reveal which emails exist.
    if (!user || user.passwordHash !== (await hashPassword(input.password, user.salt))) {
      throw new AuthError(
        'form',
        'That email and password do not match an account in this browser. Accounts are saved per browser, so one made on another device or browser will not work here.',
      )
    }
    if (!user.salt) {
      // Upgrade an older unsalted hash now that we know the password.
      user.salt = randomHex(16)
      user.passwordHash = await hashPassword(input.password, user.salt)
      writeUsers(users)
    }
    if (store.get(SESSION_KEY) === GUEST_ID) moveGuestProgress(null)
    store.set(SESSION_KEY, user.id)
    return strip(user)
  },

  continueAsGuest() {
    store.set(SESSION_KEY, GUEST_ID)
    return guestUser
  },

  signOut() {
    if (store.get(SESSION_KEY) === GUEST_ID) moveGuestProgress(null)
    store.remove(SESSION_KEY)
  },

  update(id: string, patch: Partial<Pick<User, 'name' | 'track'>>) {
    if (id === GUEST_ID) return { ...guestUser, ...patch }
    const users = readUsers().map((u) => (u.id === id ? { ...u, ...patch } : u))
    writeUsers(users)
    const found = users.find((u) => u.id === id)
    return found ? strip(found) : null
  },
}

/** Only follow redirects back into the app, never to another site or back to the auth pages. */
export function safeRedirect(from: unknown): string {
  return typeof from === 'string' && /^\/app(\/|\?|$)/.test(from) ? from : '/app'
}

interface AuthValue {
  user: User | null
  signUp: typeof api.signUp
  signIn: typeof api.signIn
  continueAsGuest: () => void
  signOut: () => void
  updateProfile: (patch: Partial<Pick<User, 'name' | 'track'>>) => void
}

const AuthContext = createContext<AuthValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(readSession)

  const signUp = useCallback<AuthValue['signUp']>(async (input) => {
    const u = await api.signUp(input)
    setUser(u)
    return u
  }, [])

  const signIn = useCallback<AuthValue['signIn']>(async (input) => {
    const u = await api.signIn(input)
    setUser(u)
    return u
  }, [])

  // Keep every open tab in step: signing in or out in one tab updates the others.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === SESSION_KEY || e.key === USERS_KEY) setUser(readSession())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const continueAsGuest = useCallback(() => setUser(api.continueAsGuest()), [])

  const signOut = useCallback(() => {
    api.signOut()
    setUser(null)
  }, [])

  const updateProfile = useCallback<AuthValue['updateProfile']>(
    (patch) => {
      if (!user) return
      setUser(api.update(user.id, patch))
    },
    [user],
  )

  const value = useMemo(
    () => ({ user, signUp, signIn, continueAsGuest, signOut, updateProfile }),
    [user, signUp, signIn, continueAsGuest, signOut, updateProfile],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const isGuest = (u: User | null) => u?.id === GUEST_ID

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>')
  return ctx
}
