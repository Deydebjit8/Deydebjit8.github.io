import { useSyncExternalStore } from 'react'

export type Theme = 'dark' | 'light'

const KEY = 'theme'
const META = { dark: '#0a0b0e', light: '#f6f3ec' } as const
const listeners = new Set<() => void>()

/** The theme is stored on <html data-theme>. An inline script in index.html sets it before first paint. */
export function getTheme(): Theme {
  return document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'
}

export function setTheme(next: Theme): void {
  document.documentElement.dataset.theme = next
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META[next])
  try {
    localStorage.setItem(KEY, next)
  } catch {
    /* private mode or storage blocked: the choice simply lasts until the tab closes */
  }
  listeners.forEach((l) => l())
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb)
  return () => listeners.delete(cb)
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, getTheme, () => 'dark' as Theme)
}
