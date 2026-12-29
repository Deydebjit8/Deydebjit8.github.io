import { m } from 'framer-motion'
import {
  builds,
  certifications,
  experience,
  projects,
  conceptualKnowledge,
  education,
  focusAreas,
  profile,
  spokenLanguages,
  targetRoles,
  workingKnowledge,
} from '../data/resume'
import { EASE } from '../lib/utils'
import { Badges } from './ui/Badges'
import { Reveal } from './ui/Reveal'
import { Section } from './ui/Section'

const list = (items: readonly string[]) => items.join(', ')

const roles = `Entry-level ${targetRoles.slice(0, -1).join(', ')} or ${targetRoles[targetRoles.length - 1]} roles`

const rows: ReadonlyArray<{ term: string; lines?: readonly string[]; badges?: readonly string[] }> = [
  { term: 'Studied', lines: education.slice(0, 2).map((e) => `${e.degree}, ${e.institution} (${e.period})`) },
  { term: 'Experience in', lines: [list(focusAreas)] },
  { term: 'Working knowledge', badges: workingKnowledge },
  { term: 'Conceptual knowledge', badges: conceptualKnowledge },
  { term: 'Builds', lines: [builds] },
  { term: 'Looking for', lines: [roles] },
  { term: 'Languages', lines: [spokenLanguages.map((l) => ('level' in l ? `${l.name} (${l.level.toLowerCase()})` : l.name)).join(', ')] },
  { term: 'Based in', lines: [profile.location] },
]

/** Counted from the lists the rest of the page already uses, so they can never drift from them. */
const STATS = [
  { value: projects.length, label: 'Major projects' },
  { value: experience.length, label: 'Internships' },
  { value: certifications.length, label: 'Certifications' },
  { value: spokenLanguages.length, label: 'Spoken languages' },
] as const

export function About() {
  return (
    <Section id="about" title="About" note="The short version">
      <Reveal>
        <p className="max-w-[30ch] font-display text-[clamp(1.85rem,3.6vw,2.9rem)] leading-[1.18] tracking-[-0.018em]">
          {profile.statement}
        </p>
      </Reveal>


      <Reveal className="mt-12">
        <dl className="grid grid-cols-2 gap-x-8 gap-y-8 border-t border-line pt-8 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col-reverse">
              <dt className="mt-3 text-[0.95rem] text-fg-3">{s.label}</dt>
              <dd className="num font-display text-[clamp(2.4rem,4.6vw,3.6rem)] leading-none tracking-[-0.02em]">{s.value}</dd>
            </div>
          ))}
        </dl>
      </Reveal>

      <dl className="mt-14 border-t border-line">
        {rows.map((r, i) => (
          <m.div
            key={r.term}
            className="grid grid-cols-1 gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[12rem_1fr]"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -6% 0px' }}
            transition={{ duration: 0.7, delay: (i % 4) * 0.05, ease: EASE }}
          >
            <dt className="text-[0.95rem] text-fg-3 sm:pt-[0.15rem]">{r.term}</dt>
            <dd className="max-w-[62ch] text-fg">
              {r.badges ? <Badges items={r.badges} label={r.term} /> : null}
              {r.lines?.map((line) => (
                <span key={line} className="block">
                  {line}
                </span>
              ))}
            </dd>
          </m.div>
        ))}
      </dl>
    </Section>
  )
}
