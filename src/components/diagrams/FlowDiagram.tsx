import type { CSSProperties } from 'react'

const NODES = 8
const W = 400
const H = 120

const points = Array.from({ length: NODES }, (_, i) => ({
  x: 24 + (i * (W - 48)) / (NODES - 1),
  y: 60 + Math.sin(i * 0.95 + 0.4) * 24,
}))

/** Eight nodes in a feed-forward chain, lit one after another. A schematic of the resume's "8-node feed-forward data-flow". */
export function FlowDiagram() {
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Schematic: eight nodes joined in a chain from left to right.">
        <polyline
          points={points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')}
          fill="none"
          stroke="rgb(var(--fg-rgb) / 0.22)"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        {points.map((p, i) => (
          <circle key={i} className="node node-pulse" cx={p.x} cy={p.y} r="6.5" style={{ '--i': i } as CSSProperties} />
        ))}
      </svg>
      <figcaption className="mono mt-3 text-fg-3">8-node feed-forward data-flow, schematic</figcaption>
    </figure>
  )
}
