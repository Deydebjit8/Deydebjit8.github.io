import { Component, type ReactNode } from 'react'
import { profile } from '../data/resume'
import { RESUME_FILENAME, RESUME_URL } from '../lib/utils'

/**
 * Last line of defence: if the page itself throws in some browser, show a plain version
 * with the essential links instead of an empty screen.
 */
export class RootBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: unknown) {
    console.error(error)
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="mx-auto max-w-2xl px-6 py-24">
        <h1 className="font-display text-5xl">{profile.name}</h1>
        <p className="mt-3 text-fg-2">{profile.title}</p>
        <p className="mt-10">This page could not be drawn in this browser. Reload it, or use the links below.</p>
        <ul className="mt-4 space-y-2 text-lamp underline underline-offset-4">
          <li>
            <a href={RESUME_URL} download={RESUME_FILENAME}>
              Download resume (PDF)
            </a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`}>{profile.email}</a>
          </li>
          <li>
            <a href={profile.linkedin.href}>LinkedIn</a>
          </li>
          <li>
            <a href={profile.github.href}>GitHub</a>
          </li>
        </ul>
      </main>
    )
  }
}
