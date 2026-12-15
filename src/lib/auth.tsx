/*
  Mock authentication.

  Everything lives in localStorage so the app works as a static site with no
  backend. Passwords are SHA-256 hashed before they are stored, but this is
  still NOT real security: anyone with the browser can read the store. Swap
  the four functions in `api` for real calls when a backend exists; the rest
  of the app only talks to useAuth().
*/
import { createContext, useCallback, useContext, useMemo, useState } from 'react'
import type { ReactNode } from 'react'

export interface User {
  id: string
  name: string
  email: string
  track: Track
  createdAt: string
}

export type Track = 'python' | 'sql' | 'both'

interface StoredUser extends User {
  passwordHash: string
}

const USERS_KEY = 'ypb-users'
const SESSION_KEY = 'ypb-session'
const GUEST_ID = 'guest'

const guestUser: User = {
  id: GUEST_ID,
  name: 'Guest',
  email: '',
  track: 'both',
  createdAt: new Date(0).toISOString(),
}

async function sha256(text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function readUsers(): StoredUser[] {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) ?? '[]') as StoredUser[]
  } catch {
    return []
  }
}

function writeUsers(users: StoredUser[]) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function strip({ passwordHash: _omit, ...user }: StoredUser): User {
  return user
}

function readSession(): User | null {
  const id = localStorage.getItem(SESSION_KEY)
  if (!id) return null
  if (id === GUEST_ID) return guestUser
  const found = readUsers().find((u) => u.id === id)
  return found ? strip(found) : null
}

export class AuthError extends Error {
  field: 'email' | 'password' | 'form'
  constructor(field: 'email' | 'password' | 'form', message: string) {
    super(message)
    this.field = field
  }
}

const api = {
  async signUp(input: { name: string; email: string; password: string; track: Track }) {
    const email = input.email.trim().toLowerCase()
    const users = readUsers()
    if (users.some((u) => u.email === email)) {
      throw new AuthError('email', 'An account with this email already exists. Sign in instead.')
    }
    const user: StoredUser = {
      id: crypto.randomUUID(),
      name: input.name.trim(),
      email,
      track: input.track,
      createdAt: new Date().toISOString(),
      passwordHash: await sha256(input.password),
    }
    writeUsers([...users, user])
    localStorage.setItem(SESSION_KEY, user.id)
    return strip(user)
  },

  async signIn(input: { email: string; password: string }) {
    const email = input.email.trim().toLowerCase()
    const user = readUsers().find((u) => u.email === email)
    // Same message for both cases so the form does not reveal which emails exist.
    if (!user || user.passwordHash !== (await sha256(input.password))) {
      throw new AuthError('form', 'That email and password do not match. Check both and try again.')
    }
    localStorage.setItem(SESSION_KEY, user.id)
    return strip(user)
  },

  continueAsGuest() {
    localStorage.setItem(SESSION_KEY, GUEST_ID)
    return guestUser
  },

  signOut() {
    localStorage.removeItem(SESSION_KEY)
  },

  update(id: string, patch: Partial<Pick<User, 'name' | 'track'>>) {
    if (id === GUEST_ID) return { ...guestUser, ...patch }
    const users = readUsers().map((u) => (u.id === id ? { ...u, ...patch } : u))
    writeUsers(users)
    const found = users.find((u) => u.id === id)
    return found ? strip(found) : null
  },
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
