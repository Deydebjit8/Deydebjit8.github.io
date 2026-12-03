import { motion, useScroll } from 'framer-motion'

/** A hairline at the top edge that fills as the page is read. Decorative only. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-tie"
      style={{ scaleX: scrollYProgress }}
    />
  )
}
