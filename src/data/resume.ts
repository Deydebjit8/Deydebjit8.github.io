/**
 * Single source of truth for every fact shown on the site.
 * Everything here comes from the final Debjit_Dey_Resume.pdf (and the three public GitHub repositories it links to).
 * Nothing is invented. The postal PIN code on the resume is intentionally not published.
 */

export interface ExternalLink {
  label: string
  href: string
}

export const profile = {
  name: 'Debjit Dey',
  title: 'Computer Science postgraduate',
  /** Short introduction, aligned with the final resume. */
  intro:
    'I completed an M.Sc. in Computer Science at the University of Calcutta in 2026. My project work includes clinical NLP, graph learning and web applications built with Python.',
  /** Professional summary, aligned with the final resume. */
  statement:
    'Computer Science postgraduate with academic project and internship experience in software development, machine learning, deep learning, biomedical NLP, knowledge graphs, graph neural networks and full-stack web development.',
  location: 'Bhatpara, West Bengal',
  email: 'debjitdey631@gmail.com',
  phone: { label: '+91 9007276902', href: 'tel:+919007276902' },
  linkedin: {
    label: 'linkedin.com/in/debjit-dey-99987b278',
    href: 'https://www.linkedin.com/in/debjit-dey-99987b278',
  },
  github: { label: 'github.com/Deydebjit8', href: 'https://github.com/Deydebjit8' },
} as const

/** "... academic project and internship experience in ..." from the summary, in the resume's order. */
export const focusAreas = [
  'Software Development',
  'Machine Learning',
  'Deep Learning',
  'Biomedical NLP',
  'Knowledge Graphs',
  'Graph Neural Networks',
  'Full-Stack Web Development',
] as const

/** "Working knowledge of ..." from the summary. */
export const workingKnowledge = ['Python', 'Java', 'C++', 'SQL', 'Django', 'FastAPI', 'REST APIs', 'Git'] as const

/** "... with conceptual knowledge of ..." from the summary. */
export const conceptualKnowledge = ['AWS', 'Azure', 'Cloud Computing'] as const

/** "Seeking entry-level ... roles" from the summary. */
export const targetRoles = ['Software Developer/Engineer', 'AI/ML', 'Data Science', 'Cloud', 'Technology Analyst'] as const

export const builds =
  'Python applications, machine learning projects, and web tools developed through coursework, research and internship work.'

export const spokenLanguages = [
  { name: 'Bengali', level: 'Native' },
  { name: 'English' },
  { name: 'Hindi' },
] as const

/* ------------------------------------------------------------- experience */

export interface Internship {
  id: 'snb' | 'wbsu'
  role: string
  focus?: string
  org: string
  place: string
  period: string
  bullets: readonly string[]
  doc: ExternalLink
  repo?: ExternalLink
}

export const experience: readonly Internship[] = [
  {
    id: 'snb',
    role: 'Web Development Intern',
    org: 'Smart Nuts and Bolts (SNB)',
    place: 'Tirupati, Andhra Pradesh (Remote)',
    period: 'Jun 2023 – Jul 2023',
    bullets: [
      'Developed an online learning platform using Python, Django, HTML, CSS, JavaScript and SQL-based data management.',
      'Implemented user authentication and course/enrolment workflows; contributed to recorded lectures, live-class/chat and student feedback features.',
      'Worked on SQL data storage/retrieval and optional Razorpay checkout integration.',
    ],
    doc: {
      label: 'View internship certificate',
      href: 'https://drive.google.com/file/d/1rkq3WFOfYCQDuycbMO9LdyZ4tw9Zr05E/view?usp=drivesdk',
    },
    repo: {
      label: 'View project on GitHub',
      href: 'https://github.com/Deydebjit8/Internship-Platform',
    },
  },
  {
    id: 'wbsu',
    role: 'Intern',
    focus: 'Bangla Isolated Character Dataset',
    org: 'West Bengal State University',
    place: 'Kolkata',
    period: 'Sep 2022 – Feb 2023',
    bullets: [
      'Prepared data collection forms and datasets of Bangla isolated characters.',
      'Collaborated with team members during data collection and research activities.',
    ],
    doc: {
      label: 'View document',
      href: 'https://drive.google.com/file/d/1A3v1OXuwlhAALfFh0PUYE-KyEqCEwk1x/view?usp=drivesdk',
    },
  },
]

/* --------------------------------------------------------------- projects */

export interface Metric {
  label: string
  value: string
  /** What the number was measured on, exactly as the resume states it. */
  basis: string
}

export interface Layer {
  name: string
  note: string
}

export interface Project {
  id: 'charta' | 'ann-security'
  name: string
  suffix?: string
  fullName?: string
  kind: string
  period: string
  summary: string
  contributions: readonly string[]
  tech: readonly string[]
  metrics?: readonly Metric[]
  /** The resume's closing result for the project, shown under the metrics. */
  outcome?: { value: string; label: string; note: string }
  /** The five CHARTA layers, in pipeline order. */
  layers?: readonly Layer[]
  /** Limitations the resume says are documented for the project. */
  limitations?: string
  doc: ExternalLink
  /** Public GitHub repository for the project. */
  repo: ExternalLink
}

export const projects: readonly Project[] = [
  {
    id: 'charta',
    name: 'CHARTA',
    fullName: 'Clinical Healthcare AI Readmission Tracking and Assessment Framework',
    kind: 'M.Sc. Final Year Major Project',
    period: 'Feb 2026 – Jun 2026',
    summary:
      'A five-layer Explainable AI framework for 30-day hospital readmission-risk prediction from unstructured clinical notes.',
    contributions: [
      'Designed a five-layer Explainable AI framework for 30-day hospital readmission-risk prediction from unstructured clinical notes.',
      'Performed Named Entity Recognition, Entity Linking and Clinical Relation Extraction using scispaCy, MeSH, RxNorm and ClinicalBERT.',
      'Constructed heterogeneous patient Knowledge Graphs and developed a ClinicalGraphSAGE model using PyTorch Geometric.',
      'Containerized the inference API with Docker and exposed predictions through FastAPI; developed a React frontend.',
      'Generated plain-English reports highlighting key readmission-risk factors (94.1% explanation coverage; at least 3 named clinical entities per report).',
    ],
    tech: ['scispaCy', 'MeSH', 'RxNorm', 'ClinicalBERT', 'PyTorch Geometric', 'Docker', 'FastAPI', 'React'],
    metrics: [
      { label: 'NER F1', value: '0.777', basis: 'NCBI Disease' },
      { label: 'Relation Extraction Micro-F1', value: '0.671', basis: 'BC5CDR' },
      { label: 'Entity Linking Acc@1', value: '0.720', basis: 'Manual check, n=40' },
      { label: 'Test AUROC', value: '0.8037', basis: 'MTSamples, heuristic proxy labels; not clinically validated' },
    ],
    outcome: {
      value: '94.1%',
      label: 'explanation coverage',
      note: 'at least 3 named clinical entities per report',
    },
    layers: [
      { name: 'Text preprocessing', note: 'Repairs and segments the raw clinical notes.' },
      { name: 'NLP extraction', note: 'Entities, links to MeSH and RxNorm, and relations (ClinicalBERT).' },
      { name: 'Patient knowledge graph', note: 'A heterogeneous graph of entities, visits and patients.' },
      { name: 'Readmission risk', note: 'ClinicalGraphSAGE on PyTorch Geometric predicts 30-day readmission.' },
      { name: 'Explainable output', note: 'A plain-English report of the key risk factors.' },
    ],
    doc: {
      label: 'View document',
      href: 'https://drive.google.com/file/d/17-HVkDySdciX5k8k-569uwl1i5Hgq73t/view?usp=drivesdk',
    },
    repo: { label: 'Source on GitHub', href: 'https://github.com/Deydebjit8/MSc-NLP-Project' },
  },
  {
    id: 'ann-security',
    name: 'Information Security Using Artificial Neural Network',
    suffix: 'Survey and Implementation',
    kind: 'B.Sc. Final Year Academic Project',
    period: 'Jan 2024 – Apr 2024',
    summary:
      'A survey of ANN-based information security, with a symmetric-key encryption and decryption heuristic implemented in Python.',
    contributions: [
      'Implemented a symmetric-key encryption/decryption heuristic in Python as an 8-node fixed data flow (key generation, XOR and index-preserving rearrangement); surveyed ANN-based information-security techniques.',
      'Built a FastAPI + MySQL REST service with a React/TypeScript/Tailwind client and CLI, supported by pytest tests, Docker and GitHub Actions CI.',
      'Documented limitations: no learning step or authentication; educational prototype, not production cryptography.',
    ],
    tech: ['Python', 'FastAPI', 'MySQL', 'React', 'TypeScript', 'Tailwind CSS', 'pytest', 'Docker', 'GitHub Actions (CI)'],
    limitations: 'No learning step or authentication. Educational prototype, not production cryptography.',
    doc: {
      label: 'View document',
      href: 'https://drive.google.com/file/d/1apa8ohVsdBiB5WmQeoIX7xXwq6sufUW2/view?usp=drivesdk',
    },
    repo: { label: 'Source on GitHub', href: 'https://github.com/Deydebjit8/Bsc_Ann_Cryptography_Project' },
  },
]

/* ----------------------------------------------------------------- skills */

export interface SkillGroup {
  title: string
  items: readonly string[]
  /** Listed in the resume as conceptual knowledge, not working knowledge. */
  conceptual?: readonly string[]
}

/** Same groups, same order, same wording as the resume. */
export const skillGroups: readonly SkillGroup[] = [
  { title: 'Programming', items: ['C', 'C++', 'Java', 'Python', 'SQL'] },
  {
    title: 'Computer Science',
    items: ['Data Structures and Algorithms', 'Object-Oriented Programming', 'DBMS', 'Computer Networks', 'Operating Systems'],
  },
  {
    title: 'Machine Learning & Data',
    items: [
      'NumPy',
      'Pandas',
      'Matplotlib',
      'Scikit-learn',
      'TensorFlow',
      'PyTorch',
      'OpenCV',
      'Machine Learning',
      'Deep Learning',
      'CNN',
      'LSTM',
      'Computer Vision',
    ],
  },
  {
    title: 'Biomedical NLP & Graphs',
    items: [
      'ClinicalBERT',
      'scispaCy',
      'Biomedical NLP',
      'Named Entity Recognition',
      'Entity Linking',
      'Relation Extraction',
      'Knowledge Graphs',
      'Graph Neural Networks',
      'PyTorch Geometric',
    ],
  },
  {
    title: 'Database & Web',
    items: ['MySQL', 'MongoDB', 'HTML', 'CSS', 'JavaScript', 'Django', 'FastAPI', 'React', 'TypeScript', 'Tailwind CSS', 'REST APIs'],
  },
  {
    title: 'Cloud & DevOps',
    items: ['Docker', 'Git', 'GitHub', 'GitHub Actions (CI)'],
    conceptual: ['AWS', 'Microsoft Azure', 'Cloud Computing'],
  },
  {
    title: 'Tools & OS',
    items: ['Jupyter Notebook', 'VS Code', 'Windows', 'Ubuntu', 'Fedora', 'Kali Linux'],
  },
]

export type UsageId = 'charta' | 'ann' | 'snb'

/**
 * Where each skill shows up in the resume's own project and internship bullets.
 * A skill is listed only when the bullet text names it (or, for "REST APIs", a REST service).
 */
export const skillUsage: ReadonlyArray<{ id: UsageId; label: string; skills: readonly string[] }> = [
  {
    id: 'charta',
    label: 'CHARTA',
    skills: [
      'scispaCy',
      'ClinicalBERT',
      'Named Entity Recognition',
      'Entity Linking',
      'Relation Extraction',
      'Knowledge Graphs',
      'PyTorch Geometric',
      'Docker',
      'FastAPI',
      'React',
    ],
  },
  {
    id: 'ann',
    label: 'B.Sc. project',
    skills: ['Python', 'FastAPI', 'MySQL', 'React', 'TypeScript', 'Tailwind CSS', 'Docker', 'GitHub Actions (CI)', 'REST APIs'],
  },
  {
    id: 'snb',
    label: 'SNB internship',
    skills: ['Python', 'HTML', 'CSS', 'JavaScript', 'Django', 'SQL'],
  },
]

/* -------------------------------------------------------------- education */

export interface EducationEntry {
  id: string
  degree: string
  institution: string
  period: string
  /** A seminar or case study the resume lists with the degree. */
  extra?: { label: string; text: string }
  score: { label: string; value: string; unit?: string }
}

export const education: readonly EducationEntry[] = [
  {
    id: 'msc',
    degree: 'M.Sc. in Computer Science',
    institution: 'University of Calcutta, West Bengal',
    period: '2024–2026',
    extra: { label: 'Seminar', text: 'Image Caption Generation using CNN–LSTM Architecture' },
    score: { label: 'CGPA', value: '6.453' },
  },
  {
    id: 'bsc',
    degree: 'B.Sc. (Hons.) in Computer Science',
    institution: 'Ramakrishna Mission Vivekananda Centenary College, West Bengal',
    period: '2021–2024',
    extra: { label: 'Case study', text: 'Microsoft’s Cloud Computing Journey' },
    score: { label: 'CGPA', value: '7.97' },
  },
  {
    id: 'hs',
    degree: 'Higher Secondary',
    institution: 'Bhatpara Amarkrishna Pathsala, West Bengal',
    period: '2021',
    score: { label: 'Percentage', value: '74.50', unit: '%' },
  },
  {
    id: 'sec',
    degree: 'Secondary',
    institution: 'Bhatpara Amarkrishna Pathsala, West Bengal',
    period: '2019',
    score: { label: 'Percentage', value: '70.30', unit: '%' },
  },
]

/* --------------------------------------------------------- certifications */

export interface Certification {
  title: string
  detail?: string
  result?: string
  year: string
  doc: ExternalLink
  /** Name of a logo in components/ui/SkillLogo.tsx, when the certificate is about one. */
  logo?: string
}

const doc = (id: string): ExternalLink => ({
  label: 'View document',
  href: `https://drive.google.com/file/d/${id}/view?usp=drivesdk`,
})

export const certifications: readonly Certification[] = [
  {
    title: 'Workshop on Quantum Computing in Biology',
    detail: 'Ramakrishna Mission Vidyamandira',
    result: 'Participation',
    year: '2026',
    doc: doc('1cY5YRYkIJnR9YdiiHy-DkQZuOao1yAdd'),
  },
  {
    title: 'IBM SkillsBuild',
    logo: 'IBM',
    detail: 'From Learner to Builder: Become an AI Agent Architect',
    year: '2025',
    doc: doc('1WGp-_l2PKZfyyXIJweVLcWKoyun-iBMu'),
  },
  {
    title: 'Course on Computer Concepts (CCC)',
    detail: 'Vedanta Foundation via RK Mission Training Centre',
    result: 'Grade A+',
    year: '2024',
    doc: doc('1L91oBJrYgX0YoCWisce7wewlbRfflZKs'),
  },
  {
    title: 'Python 3.4.3',
    logo: 'Python',
    detail: 'Spoken Tutorial Project, IIT Bombay',
    result: 'Score: 80%',
    year: '2023',
    doc: doc('1zJBWs1fQZxt-yNS61YCPROv6jyCnlOCN'),
  },
  {
    title: 'Red Hat Global Tech Summit',
    logo: 'Red Hat',
    detail: 'Career Advancement through Red Hat Technologies and DevOps',
    result: 'Participation',
    year: '2022',
    doc: doc('1QXUPZ3IhqIy0hiuNDK-_BsZKJ4cPYPRn'),
  },
  {
    title: 'Certificate in Accounting and Excel Expert',
    detail: 'Anudip Foundation',
    result: 'Grade B1',
    year: '2021',
    doc: doc('1zeGHb3MQHhXuB-HOfGR4FZQObjm07PcM'),
  },
]
