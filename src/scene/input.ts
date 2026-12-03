/**
 * Plain mutable input state for the 3D scene.
 * The canvas sits behind the page and ignores pointer events, so the scene reads the
 * window directly instead of going through the R3F event system.
 */
export const pointer = { x: 0, y: 0 }
/** `section` is continuous: 2.5 means halfway through the third section. `y` is the scroll offset in px. */
export const scroll = { section: 0, y: 0 }

/** Section ids in page order. The lamp has one pose per section. */
export const SECTION_IDS = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'certifications', 'contact'] as const

let refs = 0
let teardown: (() => void) | null = null
let tops: number[] = []

function measure() {
  tops = SECTION_IDS.map((id) => {
    const el = document.getElementById(id)
    return el ? el.getBoundingClientRect().top + window.scrollY : Number.NaN
  })
}

function update() {
  const y = window.scrollY
  scroll.y = y
  const probe = y + window.innerHeight * 0.5
  let i = 0
  for (let k = 0; k < tops.length; k++) {
    if (!Number.isNaN(tops[k]) && tops[k] <= probe) i = k
  }
  const start = tops[i]
  const next = tops.slice(i + 1).find((t) => !Number.isNaN(t))
  const end = next ?? document.documentElement.scrollHeight
  const span = Math.max(1, end - (Number.isNaN(start) ? 0 : start))
  const f = Math.min(1, Math.max(0, (probe - (Number.isNaN(start) ? 0 : start)) / span))
  scroll.section = i + f
}

export function bindInput(): () => void {
  refs++
  if (refs === 1 && typeof window !== 'undefined') {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1
      pointer.y = 1 - (e.clientY / window.innerHeight) * 2
    }
    const onScroll = () => update()
    const onLayout = () => {
      measure()
      update()
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onLayout)
    window.addEventListener('load', onLayout)
    // Section heights change when fonts load or a project's details open, so watch the page itself.
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(onLayout) : null
    ro?.observe(document.body)
    void document.fonts?.ready.then(onLayout)
    onLayout()
    teardown = () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onLayout)
      window.removeEventListener('load', onLayout)
      ro?.disconnect()
    }
  }
  return () => {
    refs--
    if (refs === 0) {
      teardown?.()
      teardown = null
    }
  }
}
