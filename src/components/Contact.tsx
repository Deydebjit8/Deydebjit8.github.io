import { useState, type ReactNode } from 'react'
import { profile, targetRoles } from '../data/resume'
import { RESUME_FILENAME, RESUME_URL, cx } from '../lib/utils'
import { IconArrowRight, IconCheck, IconCopy, IconDownload, IconExternal, IconGithub, IconLinkedin, IconMail, IconPhone, IconPin } from './ui/Icons'
import { MessageForm } from './MessageForm'
import { Magnetic } from './ui/Magnetic'
import { Reveal } from './ui/Reveal'
import { SkillLogo } from './ui/SkillLogo'

interface Row {
  id: string
  label: string
  value: string
  href?: string
  external?: boolean
  download?: boolean
  trailing?: ReactNode
}

const ROWS: readonly Row[] = [
  { id: 'email', label: 'Email', value: profile.email, href: `mailto:${profile.email}` },
  { id: 'linkedin', label: 'LinkedIn', value: profile.linkedin.label, href: profile.linkedin.href, external: true },
  { id: 'github', label: 'GitHub', value: profile.github.label, href: profile.github.href, external: true },
  { id: 'phone', label: 'Phone', value: profile.phone.label, href: profile.phone.href },
  { id: 'location', label: 'Location', value: profile.location },
  { id: 'resume', label: 'Resume (PDF)', value: RESUME_FILENAME, href: RESUME_URL, download: true },
]

const ROW_ICON: Partial<Record<string, typeof IconMail>> = {
  email: IconMail,
  linkedin: IconLinkedin,
  github: IconGithub,
  phone: IconPhone,
  location: IconPin,
  resume: IconDownload,
}

/** Async clipboard first; older browsers and non-secure pages fall back to selecting a hidden field. */
async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const keep = document.activeElement as HTMLElement | null
    try {
      const field = document.createElement('textarea')
      field.value = text
      field.setAttribute('readonly', '')
      field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none;font-size:16px'
      document.body.appendChild(field)
      field.select()
      field.setSelectionRange(0, text.length)
      const ok = document.execCommand('copy')
      field.remove()
      keep?.focus()
      return ok
    } catch {
      keep?.focus()
      return false
    }
  }
}

function CopyEmail() {
  const [state, setState] = useState<'idle' | 'done' | 'failed'>('idle')
  return (
    <button
      type="button"
      onClick={async () => {
        setState((await copyText(profile.email)) ? 'done' : 'failed')
        window.setTimeout(() => setState('idle'), 1800)
      }}
      className="btn btn-line btn-sm relative z-10 shrink-0"
    >
      {state === 'done' ? <IconCheck className="h-4 w-4" /> : <IconCopy className="h-4 w-4" />}
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy'}</span>
      <span className="sr-only"> email address</span>
    </button>
  )
}

function ContactRow({ row }: { row: Row }) {
  const valueClass =
    'min-w-0 flex-1 font-display text-[clamp(1.3rem,2.6vw,1.9rem)] leading-tight tracking-[-0.01em] [overflow-wrap:anywhere]'
  const Icon = ROW_ICON[row.id]
  return (
    <li className={cx('row relative flex flex-wrap items-center gap-x-6 gap-y-1 py-5 sm:flex-nowrap', row.href && 'row-link')}>
      <span className="flex w-full items-center gap-2.5 text-[0.92rem] text-fg-3 sm:w-36 sm:shrink-0">
        {Icon ? <Icon className="h-4 w-4 shrink-0" /> : null}
        {row.label}
      </span>
      {row.href ? (
        <a
          href={row.href}
          {...(row.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          {...(row.download ? { download: RESUME_FILENAME } : {})}
          className={cx(valueClass, "after:absolute after:inset-0 after:content-['']")}
        >
          {row.value}
          {row.external ? <span className="sr-only"> (opens in a new tab)</span> : null}
        </a>
      ) : (
        <p className={valueClass}>{row.value}</p>
      )}
      {row.id === 'email' ? (
        <CopyEmail />
      ) : row.external ? (
        <IconExternal className="arrow-nudge h-5 w-5 shrink-0 text-fg-3" />
      ) : row.download ? (
        <IconDownload className="h-5 w-5 shrink-0 text-fg-3" />
      ) : null}
    </li>
  )
}

export function Contact() {
  const roles = `${targetRoles.slice(0, -1).join(', ')} or ${targetRoles[targetRoles.length - 1]}`
  return (
    <section id="contact" aria-labelledby="contact-title" className="relative">
      <div className="wrap relative pt-[clamp(3.5rem,7vw,6rem)] pb-[clamp(4.5rem,9vw,7.5rem)]">
        <div className="rule" aria-hidden="true" />
        <div className="grid grid-cols-1 gap-x-10 gap-y-7 lg:grid-cols-12">
          <header className="lg:col-span-3">
            <p className="font-display text-[1.75rem] leading-none tracking-[-0.01em] lg:sticky lg:top-28">Contact</p>
          </header>

          <div className="min-w-0 lg:col-span-9">
            <Reveal>
              <h2
                id="contact-title"
                className="font-display text-[clamp(3rem,8.2vw,7.4rem)] leading-[0.95] tracking-[-0.035em]"
              >
                Let’s build something meaningful.
              </h2>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mt-8 max-w-[46ch] text-[1.1rem] leading-relaxed text-fg-2">Seeking entry-level {roles} roles.</p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Magnetic strength={0.2}>
                  <a href={`mailto:${profile.email}`} className="btn btn-solid">
                    <IconMail className="h-[1.1rem] w-[1.1rem]" />
                    Email me
                  </a>
                </Magnetic>
                <a
                  href={`https://mail.google.com/mail/?view=cm&fs=1&to=${profile.email}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ext relative"
                >
                  <SkillLogo name="Gmail" className="h-4 w-4" />
                  Open in Gmail
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a
                  href={`https://wa.me/${profile.phone.label.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ext relative"
                >
                  <SkillLogo name="WhatsApp" className="h-4 w-4" />
                  WhatsApp
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
                <a href={RESUME_URL} download={RESUME_FILENAME} className="ext relative">
                  <IconArrowRight className="h-4 w-4" />
                  Download resume
                </a>
              </div>
            </Reveal>

            <Reveal className="mt-16" delay={0.05}>
              <ul>
                {ROWS.map((r) => (
                  <ContactRow key={r.id} row={r} />
                ))}
              </ul>
            </Reveal>

            <Reveal className="mt-20">
              <MessageForm />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
