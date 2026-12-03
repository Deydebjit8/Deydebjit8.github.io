import { useId, useState } from 'react'
import { projects, type Project } from '../data/resume'
import { cx } from '../lib/utils'
import { FlowDiagram } from './diagrams/FlowDiagram'
import { LayerDiagram } from './diagrams/LayerDiagram'
import { IconExternal, IconPlus } from './ui/Icons'
import { Reveal } from './ui/Reveal'
import { Section } from './ui/Section'

const NUMBER: Record<Project['id'], string> = { charta: '01', 'ann-security': '02' }

function Links({ project }: { project: Project }) {
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <a href={project.doc.href} target="_blank" rel="noopener noreferrer" className="ext">
        {project.doc.label}
        <IconExternal className="h-3.5 w-3.5" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <a href={project.repo.href} target="_blank" rel="noopener noreferrer" className="ext">
        {project.repo.label}
        <IconExternal className="h-3.5 w-3.5" />
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  )
}

function Tech({ tech }: { tech: readonly string[] }) {
  return (
    <p className="text-[0.95rem] leading-relaxed text-fg-3">
      <span className="sr-only">Technologies: </span>
      {tech.join(' · ')}
    </p>
  )
}

/** The resume's bullets for the project, folded away until asked for. */
function Details({ project }: { project: Project }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="mt-8">
      <button type="button" className="toggle" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        <IconPlus className={cx('h-4 w-4 transition-transform duration-300', open && 'rotate-45')} />
        {open ? 'Hide details' : 'My contribution'}
      </button>
      <div
        id={id}
        className="grid transition-[grid-template-rows] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ gridTemplateRows: open ? '1fr' : '0fr' }}
      >
        <div className="overflow-hidden" inert={!open}>
          <ul className="space-y-3.5 pt-7">
            {project.contributions.map((c) => (
              <li
                key={c}
                className="relative max-w-[62ch] pl-6 leading-relaxed text-fg-2 before:absolute before:top-[0.8em] before:left-0 before:h-px before:w-3 before:bg-fg-3"
              >
                {c}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}

function Charta({ project }: { project: Project }) {
  const nameId = `${project.id}-name`
  return (
    <article aria-labelledby={nameId}>
      <Reveal>
        <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
          <p className="mono text-fg-3">
            {NUMBER[project.id]} / 02 · {project.kind}, {project.period}
          </p>
          <Links project={project} />
        </div>
        <h3 id={nameId} className="mt-6 font-display text-[clamp(4rem,12.5vw,10.5rem)] leading-[0.9] tracking-[-0.04em]">
          {project.name}
        </h3>
        <p className="mt-4 max-w-[36ch] text-[1.1rem] text-fg-2">{project.fullName}</p>
      </Reveal>

      <div className="mt-14 grid grid-cols-1 gap-y-14">
        <Reveal>
          <p className="max-w-[31ch] font-display text-[clamp(1.65rem,3vw,2.55rem)] leading-[1.18] tracking-[-0.015em] text-balance">
            {project.summary}
          </p>
          <div className="mt-6 max-w-[58ch]">
            <Tech tech={project.tech} />
          </div>
          <Details project={project} />
        </Reveal>
        <Reveal delay={0.1}>
          <LayerDiagram layers={project.layers ?? []} />
        </Reveal>
      </div>

      {project.metrics ? (
        <Reveal className="mt-16">
          <div className="border-t border-line pt-7">
            <h4 className="font-sans text-[0.95rem] font-medium text-fg-3">Results</h4>
            <dl className="mt-6 grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
              {project.metrics.map((m) => (
                <div key={m.label}>
                  <dt className="text-[0.95rem] text-fg-2">{m.label}</dt>
                  <dd className="mt-2">
                    <span className="num block font-display text-[clamp(2.6rem,5vw,3.8rem)] leading-none tracking-[-0.02em]">{m.value}</span>
                    <span className="mono mt-3 block max-w-[26ch] text-fg-3">{m.basis}</span>
                  </dd>
                </div>
              ))}
            </dl>
            {project.outcome ? (
              <p className="mt-10 text-fg-2">
                <span className="num mr-2 font-display text-[1.7rem] text-fg">{project.outcome.value}</span>
                {project.outcome.label}, {project.outcome.note}.
              </p>
            ) : null}
          </div>
        </Reveal>
      ) : null}
    </article>
  )
}

function Ann({ project }: { project: Project }) {
  const nameId = `${project.id}-name`
  return (
    <article aria-labelledby={nameId} className="border-t border-line pt-14">
      <div className="grid grid-cols-1 gap-x-12 gap-y-12 lg:grid-cols-12">
        <Reveal className="lg:col-span-7">
          <p className="mono text-fg-3">
            {NUMBER[project.id]} / 02 · {project.kind}, {project.period}
          </p>
          <h3 id={nameId} className="mt-5 max-w-[22ch] font-display text-[clamp(2.1rem,4.4vw,3.5rem)] leading-[1.04] tracking-[-0.025em]">
            {project.name}
          </h3>
          {project.suffix ? <p className="mt-3 text-[1.05rem] text-fg-2">{project.suffix}</p> : null}
          <p className="mt-6 max-w-[50ch] text-[1.1rem] leading-relaxed text-fg-2">{project.summary}</p>
          <div className="mt-6">
            <Tech tech={project.tech} />
          </div>
          <div className="mt-8">
            <Links project={project} />
          </div>
          <Details project={project} />
        </Reveal>
        <Reveal className="lg:col-span-5" delay={0.1}>
          <FlowDiagram />
          {project.limitations ? (
            <aside className="mt-9 border-l-2 border-tie pl-5">
              <p className="text-[0.92rem] text-fg-3">Documented limits</p>
              <p className="mt-1 text-fg">{project.limitations}</p>
            </aside>
          ) : null}
        </Reveal>
      </div>
    </article>
  )
}

export function Projects() {
  return (
    <Section id="projects" title="Projects" note="Two final-year projects: clinical AI at M.Sc., information security at B.Sc.">
      <div className="space-y-24 md:space-y-28">
        {projects.map((p) => (p.id === 'charta' ? <Charta key={p.id} project={p} /> : <Ann key={p.id} project={p} />))}
      </div>
    </Section>
  )
}
