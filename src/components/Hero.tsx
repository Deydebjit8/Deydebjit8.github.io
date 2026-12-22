import { useEffect, useRef, useState } from 'react'
import { m, useInView, useTransform, type Variants } from 'framer-motion'
import { profile } from '../data/resume'
import { usePointerParallax } from '../hooks/usePointerParallax'
import { EASE, RESUME_FILENAME, RESUME_URL, asset } from '../lib/utils'
import { TypedRoles } from './TypedRoles'
import { IconArrowDown, IconDownload } from './ui/Icons'
import { Magnetic } from './ui/Magnetic'

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.3 } },
}
const rise: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.9, ease: EASE } },
}
const line: Variants = {
  hidden: { y: '110%' },
  show: { y: 0, transition: { duration: 1.1, ease: EASE } },
}

/** India keeps one fixed offset (UTC+05:30, no daylight saving), so plain date arithmetic is exact and needs no Intl data. */
const IST_OFFSET_MS = 330 * 60_000
const two = (n: number) => String(n).padStart(2, '0')
function istTime(): string {
  const d = new Date(Date.now() + IST_OFFSET_MS)
  return `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`
}

/** Local time where he lives, filled in after mount and refreshed every 15 s. */
function LocalTime() {
  const [time, setTime] = useState('')
  useEffect(() => {
    const tick = () => setTime(istTime())
    tick()
    const id = window.setInterval(tick, 15000)
    return () => window.clearInterval(id)
  }, [])
  return time ? (
    <>
      <span aria-hidden="true"> · </span>
      <span className="mono num">{time} IST</span>
    </>
  ) : null
}

export function Hero() {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { amount: 0.05 })
  const { x, y } = usePointerParallax(inView)
  const portraitX = useTransform(x, [-1, 1], [-10, 10])
  const portraitY = useTransform(y, [-1, 1], [-6, 6])

  return (
    <section id="home" ref={ref} aria-labelledby="hero-title" className="relative isolate overflow-clip">
      {/* The hero fills the first screen, but never more than its content needs: on a tall window (a phone in "Desktop site"
          mode, a tablet held upright, a portrait or very large monitor) a full-height hero would leave a blank band. */}
      <div className="hero-wrap wrap flex min-h-[min(100svh,56rem)] flex-col pt-20 pb-12 lg:static lg:min-h-[min(100svh,68rem)] lg:justify-end lg:pt-28 lg:pb-16">
        {/* Phones and tablets: the portrait stands above the name. Desktop: it stands at the right edge. */}
        <m.div
          className="hero-portrait order-1 mx-auto aspect-[1000/1278] w-[min(58vw,22rem)] lg:absolute lg:right-[max(0rem,calc((100%-76rem)/2-2rem))] lg:bottom-0 lg:order-2 lg:mx-0 lg:h-[min(94svh,62rem)] lg:w-auto"
          // 0.01, not 0: Chrome ignores an image at opacity 0 until its fade has ended, which would report the portrait
          // as painted ~2 s late. At 1% it is invisible and counts from the first frame.
          initial={{ opacity: 0.01, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.5, delay: 0.2, ease: EASE }}
        >
          <m.div className="h-full w-full" style={{ x: portraitX, y: portraitY }}>
            <img
              src={asset('portrait-1000.webp')}
              srcSet={`${asset('portrait-640.webp')} 640w, ${asset('portrait-1000.webp')} 1000w`}
              sizes="(min-width: 1024px) 40vw, 58vw"
              width={1000}
              height={1278}
              alt="Portrait of Debjit Dey in a blue suit, white shirt and crimson tie"
              fetchPriority="high"
              decoding="async"
              draggable={false}
              className="portrait h-full w-full object-contain object-bottom"
            />
          </m.div>
        </m.div>

        <m.div
          className="hero-text relative z-10 order-2 -mt-14 max-w-[44rem] lg:order-1 lg:mt-0 lg:max-w-[46rem]"
          variants={container}
          initial="hidden"
          animate="show"
        >
          <m.p
            variants={rise}
            className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-line bg-ink/60 px-3.5 py-1.5 text-[0.88rem] text-fg-2 backdrop-blur-sm"
          >
            <span className="pulse-dot" aria-hidden="true" />
            Open to work
          </m.p>

          <h1
            id="hero-title"
            className="hero-h1 font-display text-[clamp(4.5rem,21vw,7rem)] leading-[0.88] tracking-[-0.04em] lg:text-[clamp(7rem,12vw,12.5rem)]"
          >
            <span className="-mb-[0.2em] block overflow-hidden pb-[0.2em]">
              <m.span variants={line} className="block">
                Debjit{' '}
              </m.span>
            </span>
            <span className="-mb-[0.2em] block overflow-hidden pb-[0.2em]">
              <m.span variants={line} className="block">
                Dey<span className="text-tie" aria-hidden="true">.</span>
              </m.span>
            </span>
          </h1>

          <m.p
            variants={rise}
            className="hero-title mt-5 font-display text-[clamp(1.4rem,6.4vw,1.7rem)] leading-snug tracking-[-0.01em] md:text-[2.05rem]"
          >
            {profile.title}
          </m.p>

          <m.div variants={rise}>
            <TypedRoles />
          </m.div>

          <m.p variants={rise} className="hero-intro mt-4 max-w-[35rem] text-[1.06rem] text-fg-2 md:text-[1.15rem] md:leading-relaxed">
            {profile.intro}
          </m.p>

          <m.div variants={rise} className="hero-cta mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Magnetic strength={0.22}>
              <a href="#projects" className="btn btn-solid">
                View my work
                <IconArrowDown className="h-[1.05rem] w-[1.05rem]" />
              </a>
            </Magnetic>
            <a href={RESUME_URL} download={RESUME_FILENAME} className="ext relative">
              <IconDownload className="h-4 w-4" />
              Download resume
            </a>
          </m.div>

          <m.ul variants={rise} className="hero-meta mt-9 flex flex-wrap gap-x-8 gap-y-1.5 text-[0.93rem] text-fg-3">
            <li>
              {profile.location}
              <LocalTime />
            </li>
            <li>Seeking entry-level software, AI/ML, data science, cloud and technology analyst roles</li>
          </m.ul>
        </m.div>
      </div>
    </section>
  )
}
