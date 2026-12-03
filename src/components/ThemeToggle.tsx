import { setTheme, useTheme } from '../lib/theme'
import { IconMoon, IconSun } from './ui/Icons'

/** Switches between the dark studio and a warm-paper light theme. Remembered between visits. */
export function ThemeToggle() {
  const theme = useTheme()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className="relative grid h-9 w-9 place-items-center rounded-[0.6rem] text-fg-2 transition-colors before:absolute before:-inset-1 hover:text-fg"
    >
      {theme === 'dark' ? <IconSun /> : <IconMoon />}
    </button>
  )
}
