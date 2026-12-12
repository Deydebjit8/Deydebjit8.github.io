import { useSyncExternalStore } from 'react'
import { profile } from '../data/resume'
import { IconArrowUp, IconGithub, IconLinkedin, IconMail } from './ui/Icons'

const never = () => () => {}

/** The prerendered page says the year it was built; once the browser has taken over it says the current year. */
function useYear(): number {
  return useSyncExternalStore(never, () => new Date().getFullYear(), () => __BUILD_YEAR__)
}

export function Footer() {
  const year = useYear()
  return (
    <footer className="relative z-10 border-t border-line py-9">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-3 text-[0.9rem] text-fg-3">
        <p>
          © {year} {profile.name}
        </p>
        <p>Thanks for visiting.</p>
        <p>Set in Newsreader and Hanken Grotesk. Built with React, Three.js and Framer Motion.</p>
        <ul className="flex items-center gap-2" aria-label="Find me on">
          <li>
            <a href={profile.github.href} target="_blank" rel="noopener noreferrer" aria-label="GitHub (opens in a new tab)" className="relative grid h-9 w-9 place-items-center rounded-[0.6rem] text-fg-2 transition-colors before:absolute before:-inset-1 hover:text-fg">
              <IconGithub />
            </a>
          </li>
          <li>
            <a href={profile.linkedin.href} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn (opens in a new tab)" className="relative grid h-9 w-9 place-items-center rounded-[0.6rem] text-fg-2 transition-colors before:absolute before:-inset-1 hover:text-fg">
              <IconLinkedin />
            </a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`} aria-label="Email" className="relative grid h-9 w-9 place-items-center rounded-[0.6rem] text-fg-2 transition-colors before:absolute before:-inset-1 hover:text-fg">
              <IconMail />
            </a>
          </li>
        </ul>
        <a
          href="#home"
          className="relative inline-flex items-center gap-2 text-fg-2 transition-colors before:absolute before:-inset-x-2 before:-inset-y-3 hover:text-fg"
        >
          Back to top
          <IconArrowUp className="h-4 w-4" />
        </a>
      </div>
    </footer>
  )
}
