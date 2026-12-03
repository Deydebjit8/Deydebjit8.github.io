export const cx = (...parts: Array<string | false | null | undefined>): string => parts.filter(Boolean).join(' ')

/** URL of a file in /public, respecting the Vite base path. */
export const asset = (path: string): string => `${import.meta.env.BASE_URL}${path.replace(/^\//, '')}`

export const RESUME_URL = asset('Debjit_Dey_Resume.pdf')
export const RESUME_FILENAME = 'Debjit_Dey_Resume.pdf'

/** Expo-out curve shared by every entrance so the page moves with one rhythm. */
export const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]
