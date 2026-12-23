import { asset } from '../lib/utils'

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

/** Skill → symbol in public/logos.svg. Skills without a brand logo (concepts, models, SQL) stay text-only. */
const LOGO: Partial<Record<string, string>> = {
  Python: 'python',
  Java: 'java',
  'C++': 'cplusplus',
  PyTorch: 'pytorch',
  TensorFlow: 'tensorflow',
  OpenCV: 'opencv',
  FastAPI: 'fastapi',
  Django: 'django',
  React: 'react',
  TypeScript: 'typescript',
  MySQL: 'mysql',
  MongoDB: 'mongodb',
  Docker: 'docker',
  'GitHub Actions (CI)': 'githubactions',
}
const SPRITE = asset('logos.svg')

function Group({ hidden }: { hidden?: boolean }) {
  return (
    <ul className="marquee-group" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <li key={item} className="mono flex items-center whitespace-nowrap text-fg-3">
          {LOGO[item] && (
            <svg className="mr-2 h-4 w-4" aria-hidden="true">
              <use href={`${SPRITE}#${LOGO[item]}`} />
            </svg>
          )}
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
