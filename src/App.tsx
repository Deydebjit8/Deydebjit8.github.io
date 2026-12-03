import { MotionConfig } from 'framer-motion'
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

export default function App() {
  return (
    // reducedMotion="user": with the OS setting on, Framer Motion keeps fades but drops movement.
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <ScrollProgress />
      <Backdrop />
      <Nav />
      <main id="main" tabIndex={-1} className="relative z-10 overflow-x-clip outline-none">
        <Hero />
        <SkillsMarquee />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Education />
        <Certifications />
        <Contact />
      </main>
      <Footer />
    </MotionConfig>
  )
}
