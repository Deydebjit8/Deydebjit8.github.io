import { useRef } from 'react'
import { m, useInView, useScroll, useSpring } from 'framer-motion'
import { experience, skillUsage, type Internship } from '../data/resume'
import { cx } from '../lib/utils'
import { Badges } from './ui/Badges'
import { IconExternal } from './ui/Icons'
import { Reveal } from './ui/Reveal'
import { Section } from './ui/Section'

// The timeline line sits in the gutter between the date column (9.5rem) and the text, 1.75rem into a 3.5rem gap.
const LINE_X = 'sm:left-[calc(9.5rem+1.75rem)]'

function Entry({ item }: { item: Internship }) {
  const ref = useRef<HTMLLIElement>(null)
  const current = useInView(ref, { margin: '-35% 0px -45% 0px' })
  const tools = skillUsage.find((u) => u.id === item.id)?.skills

  return (
    <li ref={ref} className="relative pb-16 pl-9 last:pb-0 sm:grid sm:grid-cols-[9.5rem_1fr] sm:gap-x-14 sm:pl-0">
      <span
        aria-hidden="true"
        className={cx(
          'absolute top-[0.62rem] left-0 h-[9px] w-[9px] rounded-full border transition-colors duration-500 sm:left-[calc(9.5rem+1.75rem-4px)]',
          current ? 'border-tie bg-tie' : 'border-fg-3 bg-ink',
        )}
      />
      <p className="mono mb-3 text-fg-3 sm:mb-0 sm:pt-[0.3rem]">{item.period}</p>
      <Reveal>
        <h3 className="font-display text-[clamp(1.75rem,3.2vw,2.4rem)] leading-[1.1] tracking-[-0.015em]">
          {item.role}
          {item.focus ? <span className="text-fg-2">, {item.focus}</span> : null}
        </h3>
        <p className="mt-2 text-fg-2">
          {item.org}, {item.place}
        </p>
        <ul className="mt-6 max-w-[60ch] space-y-3">
          {item.bullets.map((b) => (
            <li
              key={b}
              className="relative pl-6 leading-relaxed text-fg before:absolute before:top-[0.8em] before:left-0 before:h-px before:w-3 before:bg-fg-3"
            >
              {b}
            </li>
          ))}
        </ul>
        {tools ? (
          <div className="mt-6">
            <Badges items={tools} label="Technologies" />
          </div>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-x-6 gap-y-5">
          <a href={item.doc.href} target="_blank" rel="noopener noreferrer" className="ext">
            {item.doc.label}
            <IconExternal className="h-3.5 w-3.5" />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          {item.repo ? (
            <a href={item.repo.href} target="_blank" rel="noopener noreferrer" className="ext">
              {item.repo.label}
              <IconExternal className="h-3.5 w-3.5" />
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          ) : null}
        </div>
      </Reveal>
    </li>
  )
}

export function Experience() {
  const listRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 70%', 'end 60%'] })
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 })

  return (
    <Section id="experience" title="Experience" note="Two internships, 2022 to 2023">
      <ol ref={listRef} className="relative">
        <span aria-hidden="true" className={cx('absolute top-2 bottom-2 left-1 w-px bg-line-2', LINE_X)} />
        <m.span
          aria-hidden="true"
          style={{ scaleY: fill }}
          className={cx('absolute top-2 bottom-2 left-1 w-px origin-top bg-fg', LINE_X)}
        />
        {experience.map((e) => (
          <Entry key={e.id} item={e} />
        ))}
      </ol>
    </Section>
  )
}
