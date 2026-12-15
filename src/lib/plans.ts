import { isGuest, useAuth } from './auth'
import type { User } from './auth'

export type PlanId = 'guest' | 'free' | 'pro'

export const planOf = (u: User | null): PlanId => (!u || isGuest(u) ? 'guest' : u.plan === 'pro' ? 'pro' : 'free')

/** What each plan is allowed to do. The pricing section on the landing page describes the same numbers. */
export const LIMITS = {
  guest: { ai: 3, saved: 0, bugs: 3, interview: 5, revision: false },
  free: { ai: 15, saved: 5, bugs: 8, interview: 15, revision: true },
  pro: { ai: Infinity, saved: Infinity, bugs: Infinity, interview: Infinity, revision: true },
} as const

export const PLAN_NAME: Record<PlanId, string> = { guest: 'Guest', free: 'Account', pro: 'Pro' }

export function usePlan() {
  const { user } = useAuth()
  const plan = planOf(user)
  return { plan, name: PLAN_NAME[plan], limits: LIMITS[plan], user }
}

export interface PlanCard {
  id: PlanId
  name: string
  price: string
  priceNote: string
  tagline: string
  inherits: string | null
  features: string[]
}

export const PLAN_CARDS: PlanCard[] = [
  {
    id: 'guest',
    name: 'Guest',
    price: '$0',
    priceNote: 'No sign-in needed',
    tagline: 'Try everything in one tap.',
    inherits: null,
    features: [
      'Every lesson and both playgrounds',
      'Read aloud and share links',
      '3 Find the bug programs',
      '3 Prep Buddy answers a day',
      'The first 5 SQL interview questions',
      'Progress is cleared when you leave',
    ],
  },
  {
    id: 'free',
    name: 'Account',
    price: '$0',
    priceNote: 'Free with a sign-in',
    tagline: 'Keep your progress and come back to it.',
    inherits: 'Guest',
    features: [
      'Progress, streaks and quiz scores saved',
      'Revision queue that returns missed questions after 1, 3 and 7 days',
      'Save up to 5 programs and queries',
      'All 8 Find the bug programs',
      '15 Prep Buddy answers a day',
      '15 SQL interview questions',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$3',
    priceNote: 'for the whole year',
    tagline: 'Everything, with no limits.',
    inherits: 'Account',
    features: [
      'Unlimited Prep Buddy answers',
      'Unlimited saved programs and queries',
      'The full SQL interview library, all 25 questions',
      'The Python interview library when it ships',
      'Early access to exam mode and the sorting race',
    ],
  },
]
