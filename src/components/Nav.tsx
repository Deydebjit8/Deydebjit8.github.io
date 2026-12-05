import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useActiveSection } from '../hooks/useActiveSection'
import { EASE, RESUME_FILENAME, RESUME_URL } from '../lib/utils'
import { ThemeToggle } from './ThemeToggle'
import { IconClose, IconDownload, IconMenu } from './ui/Icons'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'contact', label: 'Contact' },
] as const

export function Nav() {
  const active = useActiveSection()
  const [open, setOpen] = useState(false)
  const menuRef = useRef<HTMLElement>(null)
  const toggleRef = useRef<HTMLButtonElement>(null)

  // Mobile menu: lock page scroll, make the page inert, close on Escape or when widened to desktop.
  useEffect(() => {
    if (!open) return
    const page = document.querySelectorAll('main, footer')
    page.forEach((el) => el.setAttribute('inert', ''))
    document.documentElement.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        // The focused link is about to unmount, so hand focus back to the button that opened the menu.
        toggleRef.current?.focus()
      }
    }
    const onResize = () => {
      if (window.innerWidth >= 900) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', onResize)
    menuRef.current?.querySelector<HTMLElement>('a')?.focus()
    return () => {
      page.forEach((el) => el.removeAttribute('inert'))
      document.documentElement.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', onResize)
    }
  }, [open])

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4">
        <motion.nav
          aria-label="Primary"
          initial={{ y: -24, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.9, delay: 0.4, ease: EASE }}
          className="pointer-events-auto flex items-center gap-2 rounded-[0.95rem] min-[900px]:gap-1 border border-line bg-ink/85 p-1.5 backdrop-blur-md"
        >
          <a
            href="#home"
            aria-label="DD, Debjit Dey, back to top"
            onClick={() => setOpen(false)}
            className="relative grid h-9 w-9 place-items-center rounded-[0.6rem] border border-line font-display text-[1.05rem] leading-none tracking-tight before:absolute before:-inset-[5px]"
          >
            DD
          </a>

          <ul className="hidden items-center min-[900px]:flex">
            {LINKS.map((l) => (
              <li key={l.id}>
                <a
                  href={`#${l.id}`}
                  aria-current={active === l.id ? 'location' : undefined}
                  className="relative block px-3.5 py-2 text-[0.9rem] font-medium text-fg-2 transition-colors before:absolute before:inset-x-0 before:-inset-y-1 hover:text-fg aria-[current=location]:text-fg"
                >
                  {l.label}
                  {active === l.id ? (
                    <motion.span
                      layoutId="nav-mark"
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 mx-auto h-1 w-1 rounded-full bg-tie"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  ) : null}
                </a>
              </li>
            ))}
          </ul>

          <a
            href={RESUME_URL}
            download={RESUME_FILENAME}
            className="btn btn-line btn-sm ml-1 hidden min-[900px]:inline-flex"
          >
            <IconDownload className="h-4 w-4" />
            Resume
          </a>

          <ThemeToggle />

          <button
            ref={toggleRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
            className="relative grid h-9 w-9 place-items-center rounded-[0.6rem] text-fg transition-colors before:absolute before:-inset-1 min-[900px]:hidden"
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </motion.nav>
      </header>

      <AnimatePresence>
        {open ? (
          <motion.nav
            id="mobile-menu"
            ref={menuRef}
            aria-label="Site menu"
            className="fixed inset-0 z-40 flex flex-col justify-center bg-ink/[0.97] px-8 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
          >
            <ul>
              {LINKS.map((l, i) => (
                <motion.li
                  key={l.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.045, duration: 0.55, ease: EASE }}
                >
                  <a
                    href={`#${l.id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === l.id ? 'location' : undefined}
                    className="block py-1.5 font-display text-[2.6rem] leading-tight tracking-[-0.02em] text-fg-2 aria-[current=location]:text-fg"
                  >
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <motion.a
              href={RESUME_URL}
              download={RESUME_FILENAME}
              onClick={() => setOpen(false)}
              className="btn btn-solid mt-9 w-fit"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.45, duration: 0.55, ease: EASE }}
            >
              <IconDownload className="h-[1.1rem] w-[1.1rem]" />
              Download resume
            </motion.a>
          </motion.nav>
        ) : null}
      </AnimatePresence>
    </>
  )
}
