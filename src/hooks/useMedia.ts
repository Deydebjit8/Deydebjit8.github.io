import { useSyncExternalStore } from 'react'

/** Subscribes to a CSS media query. Falls back to `fallback` where matchMedia is unavailable. */
export function useMedia(query: string, fallback = false): boolean {
  return useSyncExternalStore(
    (notify) => {
      if (typeof window === 'undefined' || !window.matchMedia) return () => {}
      const mql = window.matchMedia(query)
      mql.addEventListener('change', notify)
      return () => mql.removeEventListener('change', notify)
    },
    () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : fallback),
    () => fallback,
  )
}

/** True for a mouse or trackpad: the only case where hover/parallax effects make sense. */
export const useFinePointer = (): boolean => useMedia('(hover: hover) and (pointer: fine)')

export const usePrefersReducedMotion = (): boolean => useMedia('(prefers-reduced-motion: reduce)')
