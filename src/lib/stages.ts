import { useEffect, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/**
 * Staged mounting. The nav and the hero render first; every section below the fold then mounts in its own
 * idle slot after the first paint. The first paint waits for far less work, and no single task grows long
 * on a slow phone. The page looks the same: nothing below the fold is on screen while it mounts.
 *
 * Anything that needs a section to exist mounts the rest at once: a link with a #hash (on load, on click or
 * from the address bar), and a reload or back/forward visit, where the browser restores the scroll position.
 * Software that never lets the page idle still gets there, because every slot has a timeout.
 */

/** Number of staged slots. `<Defer at={n}>` for n = 1 … STAGE_COUNT, in page order. */
export const STAGE_COUNT = 9

const ALL = Number.POSITIVE_INFINITY
const subs = new Set<() => void>()

/**
 * Staging is for a fresh visit. It is skipped (everything mounts at once) when the page must be tall at load:
 * a link with a #hash, and a reload or back/forward visit, where the browser restores the old scroll position.
 */
function navigationType(): string | undefined {
  if (typeof performance === 'undefined') return undefined
  return (performance.getEntriesByType?.('navigation')[0] as PerformanceNavigationTiming | undefined)?.type
}

function startsComplete(): boolean {
  if (typeof window === 'undefined') return true
  if (window.location.hash.length > 1) return true
  const type = navigationType()
  return type === 'reload' || type === 'back_forward'
}

let stage = startsComplete() ? ALL : 0

function emit(): void {
  subs.forEach((fn) => fn())
}

function subscribe(fn: () => void): () => void {
  subs.add(fn)
  return () => subs.delete(fn)
}

function mountEverything(): void {
  if (stage === ALL) return
  stage = ALL
  emit()
}

/** How many staged slots are mounted so far (Infinity once all of them are). */
export function useStage(): number {
  return useSyncExternalStore(subscribe, () => stage, () => ALL)
}

/** True once every staged section is on the page. */
export function useStagesDone(): boolean {
  return useStage() >= STAGE_COUNT
}

function idFromHash(hash: string): string {
  const raw = hash.replace(/^#/, '')
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw // a malformed %-escape: use it as written
  }
}

function hashTarget(): Element | null {
  const id = idFromHash(window.location.hash)
  return id ? document.getElementById(id) : null
}

/** Runs once, from the app root. Advances one slot per idle callback and mounts everything on demand. */
export function useStaging(): void {
  useEffect(() => {
    // A fresh visit to /#projects: the browser looked for the target before the app had rendered it, so go there now.
    // (A reload or back/forward visit is left to the browser, which restores the scroll position.)
    if (navigationType() === 'navigate') hashTarget()?.scrollIntoView({ behavior: 'instant' })
    if (stage >= STAGE_COUNT) return
    const hasIdle = typeof window.requestIdleCallback === 'function'
    let handle = 0
    const queue = () => {
      handle = hasIdle ? window.requestIdleCallback(step, { timeout: 250 }) : window.setTimeout(step, 40)
    }
    const step = () => {
      if (stage >= STAGE_COUNT) return
      stage += 1
      emit()
      if (stage < STAGE_COUNT) queue()
    }
    queue()

    // An in-page link must find its target, so mount the rest before the browser scrolls to it.
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null
      const id = link ? idFromHash(link.getAttribute('href') ?? '') : ''
      if (id && !document.getElementById(id)) flushSync(mountEverything)
    }
    // Typing a #hash into the address bar fires no click: mount, then scroll to the target the browser could not find.
    const onHash = () => {
      if (hashTarget()) return
      flushSync(mountEverything)
      hashTarget()?.scrollIntoView()
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('hashchange', onHash)
    return () => {
      if (hasIdle) window.cancelIdleCallback(handle)
      else window.clearTimeout(handle)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('hashchange', onHash)
    }
  }, [])
}
