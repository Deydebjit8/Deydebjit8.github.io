import type { ReactNode } from 'react'
import { motion } from 'framer-motion'
import { EASE } from '../../lib/utils'

interface RevealProps {
  children: ReactNode
  delay?: number
  /** Distance, in px, the block travels while it fades in. Kept small on purpose. */
  y?: number
  className?: string
}

/** The one entrance the page uses below the hero: a short fade and rise, once. */
export function Reveal({ children, delay = 0, y = 14, className }: RevealProps) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  )
}
