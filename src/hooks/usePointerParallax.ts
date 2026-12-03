import { useEffect } from 'react'
import { useMotionValue, useSpring, type MotionValue } from 'framer-motion'
import { useFinePointer, usePrefersReducedMotion } from './useMedia'

/**
 * Smoothed pointer position in the range -1..1 (viewport-relative).
 * Only listens for a real mouse, and only while `active` is true.
 */
export function usePointerParallax(active = true): { x: MotionValue<number>; y: MotionValue<number> } {
  const fine = useFinePointer()
  const reduced = usePrefersReducedMotion()
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const x = useSpring(rawX, { stiffness: 55, damping: 18, mass: 0.7 })
  const y = useSpring(rawY, { stiffness: 55, damping: 18, mass: 0.7 })

  useEffect(() => {
    if (!fine || reduced || !active) {
      rawX.set(0)
      rawY.set(0)
      return
    }
    const onMove = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1)
      rawY.set((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [fine, reduced, active, rawX, rawY])

  return { x, y }
}
