import { useEffect, useState } from 'react'
import { useStage } from '../lib/stages'

/**
 * Tracks which <section> is crossing the middle of the viewport.
 * A section can report itself as another nav item via data-nav
 * (Certifications belongs to the Education tab).
 */
export function useActiveSection(initial = 'home'): string {
  const [active, setActive] = useState(initial)
  // Sections mount in stages (lib/stages.ts), so look again whenever one more has arrived.
  const stage = useStage()

  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main > section[id]'))
    if (!sections.length || !('IntersectionObserver' in window)) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.getAttribute('data-nav') ?? entry.target.id)
        }
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [stage])

  return active
}
