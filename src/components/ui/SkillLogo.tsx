import { asset, cx } from '../../lib/utils'

/** Skill → symbol in public/logos.svg. A skill with no brand logo (concepts, models, SQL, Matplotlib, AWS) has no entry and stays text-only. */
const LOGO: Partial<Record<string, string>> = {
  C: 'c',
  'C++': 'cplusplus',
  Java: 'java',
  Python: 'python',
  NumPy: 'numpy',
  Pandas: 'pandas',
  'Scikit-learn': 'scikitlearn',
  TensorFlow: 'tensorflow',
  PyTorch: 'pytorch',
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
  'Microsoft Azure': 'azure',
  'Jupyter Notebook': 'jupyter',
  'VS Code': 'vscode',
  Windows: 'windows',
  Ubuntu: 'ubuntu',
  Fedora: 'fedora',
  'Kali Linux': 'kalilinux',
}
const SPRITE = asset('logos.svg')

/** A small logo beside a skill name, or nothing when the skill has none. Decorative: the name next to it is the text. */
export function SkillLogo({ name, className }: { name: string; className?: string }) {
  const id = LOGO[name]
  if (!id) return null
  return (
    <svg className={cx('logo shrink-0', className)} aria-hidden="true">
      <use href={`${SPRITE}#${id}`} />
    </svg>
  )
}
