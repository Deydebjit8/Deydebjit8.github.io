import { useEffect, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'

/**
 * Keeping the first load light. The nav and the hero come first; the nine blocks below them (`<Defer at={n}>` in
 * App.tsx, in page order) wait their turn. The page reaches the browser in one of two ways.
 *
 * Prerendered (the production build, scripts/prerender.mjs): every block is already in the HTML, so the page is
 * tall from the first byte, every link target exists and a crawler that never runs JavaScript still has the text.
 * React attaches to ("hydrates") a block only when it is needed: when it comes within a screen of the viewport,
 * or when the visitor touches it (pointer, keyboard, focus, a screen reader's click). A block nobody scrolls to
 * is never attached, and its markup is simply the page.
 *
 * Rendered in the browser (the dev server, an empty #root): each block mounts in its own idle slot after the first
 * paint, so the first paint waits for far less work and no single task grows long on a slow phone. Anything that
 * needs a block to exist mounts the rest at once: a link with a #hash (on load, on click or from the address bar),
 * and a reload or back/forward visit, where the browser restores the scroll position. Software that never lets
 * the page idle still gets there, because every slot has a timeout.
 */

/** Number of blocks. `<Defer at={n}>` for n = 1 … STAGE_COUNT, in page order. */
export const STAGE_COUNT = 9

const ALL = Number.POSITIVE_INFINITY
const subs = new Set<() => void>()

/**
 * True on the server and when the page arrived with its markup already in #root (scripts/prerender.mjs).
 * The dev server sends an empty #root, so there the page is rendered from scratch.
 */
export const PRERENDERED: boolean =
  typeof document === 'undefined' || document.getElementById('root')?.hasChildNodes() === true

function emit(): void {
  subs.forEach((fn) => fn())
}

function subscribe(fn: () => void): () => void {
  subs.add(fn)
  return () => subs.delete(fn)
}

/** Runs `fn` when the browser is idle, or soon after where it has no idle callback. Returns the cancel. */
function whenIdle(fn: () => void, timeout: number, fallbackDelay: number): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(fn, { timeout })
    return () => window.cancelIdleCallback(id)
  }
  const id = window.setTimeout(fn, fallbackDelay)
  return () => window.clearTimeout(id)
}

/* ------------------------------------------------------------------ rendered in the browser */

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

/** How many blocks are mounted so far (a page rendered in the browser). Infinity once all of them are. */
let stage = startsComplete() ? ALL : 0

function mountEverything(): void {
  if (stage === ALL) return
  stage = ALL
  emit()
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

/** Advances one block per idle callback and mounts everything on demand. Returns the cleanup. */
function stageOnIdle(): () => void {
  // A fresh visit to /#projects: the browser looked for the target before the app had rendered it, so go there now.
  // (A reload or back/forward visit is left to the browser, which restores the scroll position.)
  if (navigationType() === 'navigate') hashTarget()?.scrollIntoView({ behavior: 'instant' })
  if (stage >= STAGE_COUNT) return () => {}
  let cancel = () => {}
  const queue = () => {
    cancel = whenIdle(step, 250, 40)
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
    cancel()
    document.removeEventListener('click', onClick, true)
    window.removeEventListener('hashchange', onHash)
  }
}

/* ------------------------------------------------------------------ prerendered */

const opened = new Set<number>()
const waiters = new Map<number, { promise: Promise<void>; resolve: () => void }>()
let quiet = false

/** True once React may attach to block `at`. The server renders every block, so there every block is open. */
export function isOpen(at: number): boolean {
  return typeof window === 'undefined' || opened.has(at)
}

/** Settles when block `at` opens. One promise per block, so React can suspend on it and be woken by it. */
export function whenOpen(at: number): Promise<void> {
  let waiter = waiters.get(at)
  if (!waiter) {
    let resolve!: () => void
    const promise = new Promise<void>((done) => {
      resolve = done
    })
    waiter = { promise, resolve }
    waiters.set(at, waiter)
  }
  return waiter.promise
}

function openBlock(at: number): void {
  if (opened.has(at)) return
  opened.add(at)
  const waiter = waiters.get(at)
  if (!waiter) return
  waiters.delete(at)
  waiter.resolve()
}

function openAll(): void {
  for (let at = 1; at <= STAGE_COUNT; at += 1) openBlock(at)
}

/**
 * The elements of each prerendered block, in page order. React wraps a block in `<!--$-->` … `<!--/$-->`, so the
 * markers say where one ends. Null when the page does not hold exactly one marked block per slot.
 */
function findBlocks(): Element[][] | null {
  const root = document.getElementById('root')
  if (!root) return null
  const blocks: Element[][] = []
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_COMMENT)
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if ((node as Comment).data !== '$') continue
    const elements: Element[] = []
    for (let n = node.nextSibling; n; n = n.nextSibling) {
      if (n.nodeType === Node.COMMENT_NODE && (n as Comment).data === '/$') break
      if (n instanceof Element) elements.push(n)
    }
    blocks.push(elements)
  }
  return blocks.length === STAGE_COUNT && blocks.every((elements) => elements.length > 0) ? blocks : null
}

/** Opens a block when it nears the viewport or is touched. Returns the cleanup. */
function openOnDemand(): () => void {
  const blocks = findBlocks()
  // An unexpected page, or a browser without IntersectionObserver: attach to everything rather than leave a block inert.
  if (!blocks || !('IntersectionObserver' in window)) {
    openAll()
    return () => {}
  }
  const slotOf = new Map<Element, number>()
  blocks.forEach((elements, i) => elements.forEach((el) => slotOf.set(el, i + 1)))

  // A screen ahead of the viewport, so a block is attached before a scroll reaches it.
  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        io.unobserve(entry.target)
        openBlock(slotOf.get(entry.target) ?? 0)
      }
    },
    { rootMargin: '100% 0px' },
  )
  slotOf.forEach((_, el) => io.observe(el))

  // Touching a block opens it even if the observer has not seen it yet (a keyboard, a screen reader, a quick tap).
  const onTouch = (e: Event) => {
    const target = e.target
    if (!(target instanceof Node)) return
    const i = blocks.findIndex((elements) => elements.some((el) => el.contains(target)))
    if (i >= 0) openBlock(i + 1)
  }
  const events = ['pointerdown', 'click', 'keydown', 'focusin'] as const
  events.forEach((type) => document.addEventListener(type, onTouch, true))

  // Extras such as the 3D backdrop wait for the load to finish and the browser to idle.
  let cancelIdle = () => {}
  const settle = () => {
    cancelIdle = whenIdle(
      () => {
        quiet = true
        emit()
      },
      1000,
      200,
    )
  }
  if (document.readyState === 'complete') settle()
  else window.addEventListener('load', settle, { once: true })

  return () => {
    io.disconnect()
    events.forEach((type) => document.removeEventListener(type, onTouch, true))
    window.removeEventListener('load', settle)
    cancelIdle()
  }
}

/* ------------------------------------------------------------------ for components */

/** How many blocks are mounted so far in a page rendered in the browser; Infinity everywhere else. */
export function useStage(): number {
  return useSyncExternalStore(subscribe, () => (PRERENDERED ? ALL : stage), () => ALL)
}

/** True once the page has what the extras (the 3D backdrop) wait for: every block mounted, or the load settled. */
export function useStagesDone(): boolean {
  const stagesMounted = useStage() >= STAGE_COUNT
  const settled = useSyncExternalStore(subscribe, () => quiet, () => false)
  return PRERENDERED ? settled : stagesMounted
}

/** Runs once, from the app root. */
export function useStaging(): void {
  useEffect(() => (PRERENDERED ? openOnDemand() : stageOnIdle()), [])
}
