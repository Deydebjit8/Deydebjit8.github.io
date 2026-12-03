import { motion } from 'framer-motion'
import { education } from '../data/resume'
import { EASE } from '../lib/utils'
import { Section } from './ui/Section'

export function Education() {
  return (
    <Section id="education" title="Education" note="Computer Science at M.Sc. and B.Sc. level">
      <div>
        {education.map((e, i) => (
          <motion.div
            key={e.id}
            className="row grid grid-cols-1 gap-x-8 gap-y-2 py-7 sm:grid-cols-[7.5rem_1fr_auto] sm:items-baseline"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -6% 0px' }}
            transition={{ duration: 0.7, delay: (i % 2) * 0.06, ease: EASE }}
          >
            <p className="mono text-fg-3">{e.period}</p>
            <div className="min-w-0">
              <h3 className="font-display text-[clamp(1.45rem,2.5vw,1.95rem)] leading-[1.15] tracking-[-0.012em]">{e.degree}</h3>
              <p className="mt-1 text-fg-2">{e.institution}</p>
              {e.extra ? (
                <p className="mt-3 text-[0.95rem] leading-relaxed text-fg-3">
                  <span className="text-fg-2">{e.extra.label}:</span> {e.extra.text}
                </p>
              ) : null}
            </div>
            <p className="num mt-1 flex items-baseline gap-2.5 sm:mt-0 sm:justify-end">
              <span className="text-[0.88rem] text-fg-3">{e.score.label}</span>
              <span className="font-display text-[2.1rem] leading-none tracking-[-0.01em]">
                {e.score.value}
                {e.score.unit}
              </span>
            </p>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}
