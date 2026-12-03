interface IconProps {
  className?: string
}

const common = {
  width: 20,
  height: 20,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.6,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
  focusable: false,
} as const

export const IconDownload = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
  </svg>
)

export const IconArrowDown = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M12 5v14m7-7-7 7-7-7" />
  </svg>
)

export const IconExternal = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />
  </svg>
)

export const IconMail = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m3.5 7 8.5 6 8.5-6" />
  </svg>
)

export const IconPhone = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
  </svg>
)

export const IconGithub = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
)

export const IconLinkedin = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
)

export const IconPin = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
)

export const IconPlus = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M12 5v14M5 12h14" />
  </svg>
)

export const IconMenu = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M4 8h16M4 16h16" />
  </svg>
)

export const IconClose = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
)

export const IconCheck = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="m5 12.5 4.5 4.5L19 7.5" />
  </svg>
)

export const IconCopy = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <rect x="9" y="9" width="11" height="11" rx="2" />
    <path d="M5 15V6a2 2 0 0 1 2-2h9" />
  </svg>
)

export const IconArrowUp = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M12 19V5m-7 7 7-7 7 7" />
  </svg>
)

export const IconArrowRight = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M5 12h14m-7-7 7 7-7 7" />
  </svg>
)

export const IconSun = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
)

export const IconMoon = ({ className }: IconProps) => (
  <svg {...common} className={className}>
    <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
  </svg>
)
