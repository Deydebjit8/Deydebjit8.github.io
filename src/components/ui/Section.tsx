import type { ReactNode } from 'react'

interface SectionProps {
  id: string
  title: string
  /** One quiet line under the title, in the margin column. */
  note?: string
  /** Reports itself as another nav item (Certifications belongs to the Education tab). */
  nav?: string
  children: ReactNode
}

/**
 * A ruled section: the title sits in a narrow left column and stays put while the content scrolls past,
 * like a margin note. Below the desktop breakpoint it is simply stacked.
 */
export function Section({ id, title, note, nav, children }: SectionProps) {
  const titleId = `${id}-title`
  return (
    <section id={id} data-nav={nav} aria-labelledby={titleId} className="relative">
      <div className="wrap relative pt-[clamp(3.5rem,7vw,6rem)] pb-[clamp(4.5rem,10vw,8.5rem)]">
        <div className="rule" aria-hidden="true" />
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-12">
          <header className="lg:col-span-3">
            <div className="lg:sticky lg:top-28">
              <h2 id={titleId} className="font-display text-[1.75rem] leading-none tracking-[-0.01em]">
                {title}
              </h2>
              {note ? <p className="mt-3 max-w-[16rem] text-[0.92rem] leading-snug text-fg-3">{note}</p> : null}
            </div>
          </header>
          <div className="min-w-0 lg:col-span-9">{children}</div>
        </div>
      </div>
    </section>
  )
}
