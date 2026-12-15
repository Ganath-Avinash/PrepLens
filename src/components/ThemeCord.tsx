import { PullCord } from 'pullcord'
import 'pullcord/pullcord.css'
import { useTheme } from '../lib/theme'

/** The theme switch: a ceiling cord. Pull it to flip between the night and day sky. */
export function ThemeCord() {
  const { theme, toggle } = useTheme()
  return (
    <div className="theme-cord">
      <PullCord onPull={toggle} pulled={theme === 'light'} ariaLabel={theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme'} />
    </div>
  )
}
