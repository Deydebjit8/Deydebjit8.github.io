import { asset, cx } from '../../lib/utils'

/** Skill → symbol in public/logos.svg. A skill with no logo of its own (concepts, SQL, ClinicalBERT) has no entry and stays text-only. */
const LOGO: Partial<Record<string, string>> = {
  C: 'c',
  'C++': 'cplusplus',
  Java: 'java',
  Python: 'python',
  NumPy: 'numpy',
  Pandas: 'pandas',
  Matplotlib: 'matplotlib',
  'Scikit-learn': 'scikitlearn',
  TensorFlow: 'tensorflow',
  PyTorch: 'pytorch',
  'PyTorch Geometric': 'pyg',
  OpenCV: 'opencv',
  MySQL: 'mysql',
  MongoDB: 'mongodb',
  HTML: 'html5',
  CSS: 'css3',
  JavaScript: 'javascript',
  Django: 'django',
  FastAPI: 'fastapi',
  React: 'react',
  TypeScript: 'typescript',
  'Tailwind CSS': 'tailwindcss',
  Docker: 'docker',
  Git: 'git',
  GitHub: 'github',
  'GitHub Actions (CI)': 'githubactions',
  AWS: 'aws',
  'Microsoft Azure': 'azure',
  'Jupyter Notebook': 'jupyter',
  'VS Code': 'vscode',
  Windows: 'windows',
  Ubuntu: 'ubuntu',
  Fedora: 'fedora',
  'Kali Linux': 'kalilinux',
  // Named outside the Skills list: project tags, certificates and contact links.
  Azure: 'azure',
  pytest: 'pytest',
  IBM: 'ibm',
  'Red Hat': 'redhat',
  Gmail: 'gmail',
  WhatsApp: 'whatsapp',
}
/** Wordmarks much wider than tall: in a square box they would be too small to read. */
const WIDE: Partial<Record<string, string>> = { aws: '1.75em', ibm: '2.4em' }
const SPRITE = asset('logos.svg')
/** scispaCy's logo exists only as a picture, so it is its own small file rather than a sprite symbol. */
const SCISPACY = asset('scispacy.png')

/** A small logo beside a skill name, or nothing when the skill has none. Decorative: the name next to it is the text. */
export function SkillLogo({ name, className }: { name: string; className?: string }) {
  if (name === 'scispaCy') {
    return <img src={SCISPACY} alt="" width={48} height={48} className={cx('logo shrink-0', className)} />
  }
  const id = LOGO[name]
  if (!id) return null
  return (
    <svg className={cx('logo shrink-0', className)} style={WIDE[id] ? { width: WIDE[id] } : undefined} aria-hidden="true">
      <use href={`${SPRITE}#${id}`} />
    </svg>
  )
}
