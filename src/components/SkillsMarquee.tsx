import { SkillLogo } from './ui/SkillLogo'

/** Every item below is named in the resume's Skills section. */
const ITEMS = [
  'Python',
  'Java',
  'C++',
  'SQL',
  'PyTorch',
  'PyTorch Geometric',
  'TensorFlow',
  'ClinicalBERT',
  'scispaCy',
  'Knowledge Graphs',
  'Graph Neural Networks',
  'OpenCV',
  'FastAPI',
  'Django',
  'React',
  'TypeScript',
  'MySQL',
  'MongoDB',
  'Docker',
  'GitHub Actions (CI)',
] as const

function Group({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="marquee-group" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <li key={item} className="mono flex items-center whitespace-nowrap text-fg-3">
          <SkillLogo name={item} className="mr-2 h-4 w-4" />
          {item}
          <span className="ml-10 text-tie" aria-hidden="true">
            ·
          </span>
        </li>
      ))}
    </ul>
  )
}

/** A slow ticker of the main tools. Pauses on hover; becomes a still, wrapped list for reduced-motion users. */
export function SkillsMarquee() {
  return (
    <section aria-label="Main technologies" className="relative z-10 border-y border-line py-5">
      <div className="marquee">
        <Group />
        <Group hidden />
      </div>
    </section>
  )
}
