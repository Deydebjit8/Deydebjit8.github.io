import { useMemo, useState } from 'react'
import { m } from 'framer-motion'
import { skillGroups, skillUsage, type UsageId } from '../data/resume'
import { EASE, cx } from '../lib/utils'
import { Reveal } from './ui/Reveal'
import { Section } from './ui/Section'
import { SkillLogo } from './ui/SkillLogo'

export function Skills() {
  const [mode, setMode] = useState<UsageId | null>(null)
  const [group, setGroup] = useState<string | null>(null)
  const shown = group ? skillGroups.filter((g) => g.title === group) : skillGroups
  const current = skillUsage.find((u) => u.id === mode)
  const used = useMemo(() => (current ? new Set(current.skills) : null), [current])

  return (
    <Section id="skills" title="Skills" note="Grouped as on my CV">
      <Reveal>
        <div className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-3">
          <p id="group-label" className="text-[0.95rem] text-fg-3">
            Show
          </p>
          <div role="group" aria-labelledby="group-label" className="flex flex-wrap gap-2">
            <button type="button" className="toggle" aria-pressed={group === null} onClick={() => setGroup(null)}>
              All
            </button>
            {skillGroups.map((g) => (
              <button
                key={g.title}
                type="button"
                className="toggle"
                aria-pressed={group === g.title}
                onClick={() => setGroup((cur) => (cur === g.title ? null : g.title))}
              >
                {g.title}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {group ? `Showing ${group} only.` : ''}
        </p>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          <p id="usage-label" className="text-[0.95rem] text-fg-3">
            Underline what I used in
          </p>
          <div role="group" aria-labelledby="usage-label" className="flex flex-wrap gap-2">
            {skillUsage.map((u) => (
              <button
                key={u.id}
                type="button"
                className="toggle"
                aria-pressed={mode === u.id}
                onClick={() => setMode((cur) => (cur === u.id ? null : u.id))}
              >
                {u.label}
              </button>
            ))}
          </div>
        </div>
        <p className="sr-only" aria-live="polite">
          {current ? `${current.skills.length} skills used in ${current.label} are underlined.` : ''}
        </p>
      </Reveal>

      <div className="mt-8">
        {shown.map((g, i) => (
          <m.div
            key={g.title}
            className="row grid grid-cols-1 gap-x-8 gap-y-2 py-5 sm:grid-cols-[11.5rem_1fr]"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '0px 0px -6% 0px' }}
            transition={{ duration: 0.7, delay: (i % 3) * 0.05, ease: EASE }}
          >
            <h3 className="font-sans text-[0.95rem] font-medium text-fg-3 sm:pt-[0.4rem]">{g.title}</h3>
            <div>
              <ul className="flex flex-wrap gap-x-5 gap-y-0.5 text-[1.1rem] leading-[1.6]">
                {g.items.map((item) => {
                  const on = used?.has(item)
                  return (
                    <li
                      key={item}
                      className={cx(
                        'flex items-center transition-colors duration-300',
                        !used && 'text-fg',
                        used && on && 'text-fg underline decoration-tie decoration-[1.5px] underline-offset-[0.3em]',
                        used && !on && 'text-fg-3',
                      )}
                    >
                      <SkillLogo
                        name={item}
                        className={cx(
                          'mr-2 h-[1.05em] w-[1.05em] transition-opacity duration-300',
                          used && !on && 'opacity-40',
                        )}
                      />
                      {item}
                    </li>
                  )
                })}
              </ul>
              {g.conceptual ? (
                <p className="mt-3 text-[0.95rem] leading-relaxed text-fg-3">
                  <span className="text-fg-2">Conceptual knowledge:</span>{' '}
                  {g.conceptual.map((c, i) => (
                    <span key={c}>
                      {i > 0 && ', '}
                      <SkillLogo name={c} className="mr-1.5 inline h-[1.05em] w-[1.05em] align-[-0.15em]" />
                      {c}
                    </span>
                  ))}
                </p>
              ) : null}
            </div>
          </m.div>
        ))}
      </div>
    </Section>
  )
}
