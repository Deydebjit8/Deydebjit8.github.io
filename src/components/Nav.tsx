import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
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
  const listRef = useRef<HTMLDivElement>(null)
  const markRef = useRef<HTMLSpanElement>(null)

  // The dot under the current link: one element that glides between links. It replaces a Framer Motion shared-layout
  // animation, whose layout engine cost more to load than the rest of the page's motion. Positions are read after
  // layout (a ResizeObserver reports once, after the first layout), so nothing forces layout before the first paint.
  const placeRef = useRef<(glide: boolean) => void>(() => {})
  const placedOnce = useRef(false)
  useEffect(() => {
    const box = listRef.current
    const mark = markRef.current
    if (!box || !mark) return
    let raf = 0
    placeRef.current = (glide) => {
      const link = box.querySelector<HTMLElement>('a[aria-current="location"]')
      // Below 900px the list is display:none (offsetParent is null): there is nothing to mark.
      if (!link || box.offsetParent === null) {
        mark.style.opacity = '0'
        return
      }
      if (!glide) {
        // First placement, a resize or a web-font swap: jump. Only a change of section glides.
        mark.dataset.jump = ''
        cancelAnimationFrame(raf)
        raf = requestAnimationFrame(() => delete mark.dataset.jump)
      }
      mark.style.transform = `translateX(${link.offsetLeft + link.offsetWidth / 2 - 2}px)`
      mark.style.opacity = '1'
    }
    if (typeof ResizeObserver !== 'function') {
      placeRef.current(false)
      return
    }
    const ro = new ResizeObserver(() => placeRef.current(false))
    ro.observe(box)
    return () => {
      ro.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])
  useEffect(() => {
    if (!placedOnce.current) {
      placedOnce.current = true // the observer places the dot for the first time
      return
    }
    placeRef.current(true)
  }, [active])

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
        <m.nav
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

          <div ref={listRef} className="relative hidden min-[900px]:block">
            <ul className="flex items-center">
              {LINKS.map((l) => (
                <li key={l.id}>
                  <a
                    href={`#${l.id}`}
                    aria-current={active === l.id ? 'location' : undefined}
                    className="relative block px-3.5 py-2 text-[0.9rem] font-medium text-fg-2 transition-colors before:absolute before:inset-x-0 before:-inset-y-1 hover:text-fg aria-[current=location]:text-fg"
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
            <span
              ref={markRef}
              aria-hidden="true"
              className="nav-mark pointer-events-none absolute bottom-0 left-0 h-1 w-1 rounded-full bg-tie opacity-0"
            />
          </div>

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
        </m.nav>
      </header>

      <AnimatePresence>
        {open ? (
          <m.nav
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
                <m.li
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
                </m.li>
              ))}
            </ul>
            <m.a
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
            </m.a>
          </m.nav>
        ) : null}
      </AnimatePresence>
    </>
  )
}
