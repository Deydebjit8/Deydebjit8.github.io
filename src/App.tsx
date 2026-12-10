import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import { About } from './components/About'
import { Backdrop } from './components/Backdrop'
import { Certifications } from './components/Certifications'
import { Contact } from './components/Contact'
import { Education } from './components/Education'
import { Experience } from './components/Experience'
import { Footer } from './components/Footer'
import { Hero } from './components/Hero'
import { Nav } from './components/Nav'
import { Projects } from './components/Projects'
import { ScrollProgress } from './components/ScrollProgress'
import { SkillsMarquee } from './components/SkillsMarquee'
import { Skills } from './components/Skills'
import { Defer } from './components/ui/Defer'
import { useStaging } from './lib/stages'

export default function App() {
  useStaging()
  return (
    // domAnimation: animation, in-view and hover/tap, without the layout and drag engines the page never uses.
    // strict: a stray `motion.*` component (which would bring those engines back) fails loudly instead.
    <LazyMotion features={domAnimation} strict>
      {/* reducedMotion="user": with the OS setting on, Framer Motion keeps fades but drops movement. */}
      <MotionConfig reducedMotion="user">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <ScrollProgress />
        <Backdrop />
        <Nav />
        {/* Hero first. The sections below mount one by one after the first paint (lib/stages.ts). */}
        <main id="main" tabIndex={-1} className="relative z-10 overflow-x-clip outline-none">
          <Hero />
          <Defer at={1}>
            <SkillsMarquee />
          </Defer>
          <Defer at={2}>
            <About />
          </Defer>
          <Defer at={3}>
            <Experience />
          </Defer>
          <Defer at={4}>
            <Projects />
          </Defer>
          <Defer at={5}>
            <Skills />
          </Defer>
          <Defer at={6}>
            <Education />
          </Defer>
          <Defer at={7}>
            <Certifications />
          </Defer>
          <Defer at={8}>
            <Contact />
          </Defer>
        </main>
        <Defer at={9}>
          <Footer />
        </Defer>
      </MotionConfig>
    </LazyMotion>
  )
}
