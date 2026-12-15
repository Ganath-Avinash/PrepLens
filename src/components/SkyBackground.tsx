import SkyGradient, { DAY, NIGHT } from './SkyGradient'
import { useTheme } from '../lib/theme'

/**
 * The page background for every screen: a slow sky gradient, deep at night and pale by day.
 * A soft veil on top keeps text on the glass panels readable wherever the clouds drift.
 */
export function SkyBackground() {
  const { theme } = useTheme()
  const dark = theme === 'dark'
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
      <SkyGradient key={theme} palette={dark ? NIGHT : DAY} />
      <div className="absolute inset-0" style={{ background: dark ? 'linear-gradient(180deg, rgba(6,10,24,0.1), rgba(6,10,24,0.4))' : 'linear-gradient(180deg, rgba(255,255,255,0.25), rgba(255,255,255,0.05))' }} />
    </div>
  )
}
