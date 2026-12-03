import { useEffect, useRef, useState } from 'react'
import { useInView } from 'framer-motion'
import type { Layer } from '../../data/resume'
import { usePrefersReducedMotion } from '../../hooks/useMedia'
import { cx } from '../../lib/utils'

const CX = 180
const A = 150 // half width of a plate
const B = 62 // half height of a plate (isometric, about 2.4 : 1)
const STEP = 66 // vertical distance between plates
const BASE = 342 // centre of the lowest plate

type P = readonly [number, number]
const mix = (p: P, q: P, t: number): P => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
const pt = (p: P) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`

/** An exploded view of the five CHARTA layers. The list beside it and the plates highlight each other. */
export function LayerDiagram({ layers }: { layers: readonly Layer[] }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { amount: 0.35 })
  const reduced = usePrefersReducedMotion()
  const [active, setActive] = useState(0)
  const [pinned, setPinned] = useState(false)

  // Until someone touches the list, the highlight walks up the stack, slowly, while the diagram is on screen.
  useEffect(() => {
    if (!inView || reduced || pinned) return
    const id = window.setInterval(() => setActive((a) => (a + 1) % layers.length), 2400)
    return () => window.clearInterval(id)
  }, [inView, reduced, pinned, layers.length])

  const select = (i: number, pin = true) => {
    setActive(i)
    if (pin) setPinned(true)
  }

  return (
    <div ref={ref} className="flex flex-col gap-8 sm:flex-row sm:items-center sm:gap-10">
      <svg
        viewBox="0 0 360 410"
        className="mx-auto h-auto w-[min(100%,21rem)] shrink-0 overflow-visible sm:mx-0"
        aria-hidden="true"
        focusable="false"
      >
        {layers.map((_, i) => {
          const cy = BASE - i * STEP
          const top: P = [CX, cy - B]
          const right: P = [CX + A, cy]
          const bottom: P = [CX, cy + B]
          const left: P = [CX - A, cy]
          const grid = [1 / 3, 2 / 3].flatMap((t) => [
            `M${pt(mix(left, top, t))} L${pt(mix(bottom, right, t))}`,
            `M${pt(mix(right, top, t))} L${pt(mix(bottom, left, t))}`,
          ])
          return (
            <g key={i} className={cx('plate', active === i && 'plate-on')}>
              <polygon points={[top, right, bottom, left].map(pt).join(' ')} strokeWidth="1" strokeLinejoin="round" />
              <path className="plate-grid" d={grid.join(' ')} strokeWidth="1" />
              <circle className="plate-dot" cx={CX} cy={cy} r="3" />
              <text x={CX + A + 6} y={cy + 4} className="plate-dot" fontSize="11" fontFamily="var(--font-mono)">
                {String(i + 1).padStart(2, '0')}
              </text>
            </g>
          )
        })}
      </svg>

      <ol className="min-w-0 flex-1">
        {layers.map((l, i) => (
          <li key={l.name}>
            <button
              type="button"
              aria-pressed={active === i}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse') select(i)
              }}
              onFocus={() => select(i)}
              onClick={() => select(i)}
              className="flex w-full gap-4 py-3 text-left"
            >
              <span className="mono pt-1 text-fg-3">{String(i + 1).padStart(2, '0')}</span>
              <span className="block min-w-0">
                <span
                  className={cx(
                    'block font-display text-[1.3rem] leading-tight transition-colors duration-300',
                    active === i ? 'text-fg' : 'text-fg-2',
                  )}
                >
                  {l.name}
                </span>
                <span
                  className={cx(
                    'mt-1 block text-[0.92rem] leading-snug transition-colors duration-300',
                    active === i ? 'text-fg-2' : 'text-fg-3',
                  )}
                >
                  {l.note}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}
