import { motion } from 'framer-motion'
import { certifications } from '../data/resume'
import { EASE } from '../lib/utils'
import { IconExternal } from './ui/Icons'
import { Section } from './ui/Section'

export function Certifications() {
  return (
    <Section id="certifications" nav="certifications" title="Certifications" note={`${certifications.length} entries, from 2021 to 2026`}>
      <div>
        {certifications.map((c, i) => (
          <motion.div
            key={c.title}
            className="row grid grid-cols-1 gap-x-8 gap-y-2 py-6 sm:grid-cols-[5rem_1fr_auto] sm:items-baseline"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -6% 0px' }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.05, ease: EASE }}
          >
            <p className="mono text-fg-3">{c.year}</p>
            <div className="min-w-0">
              <h3 className="font-display text-[clamp(1.35rem,2.2vw,1.65rem)] leading-tight tracking-[-0.01em]">{c.title}</h3>
              {c.detail ? <p className="mt-1 text-fg-2">{c.detail}</p> : null}
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-2 sm:mt-0 sm:justify-end">
              {c.result ? <span className="mono text-fg-2">{c.result}</span> : null}
              <a href={c.doc.href} target="_blank" rel="noopener noreferrer" className="ext">
                {c.doc.label}
                <IconExternal className="h-3.5 w-3.5" />
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
