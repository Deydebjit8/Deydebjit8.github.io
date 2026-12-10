import type { ReactNode } from 'react'
import { useStage } from '../../lib/stages'

/** Renders its children from slot `at` on (see lib/stages.ts). Before that it renders nothing. */
export function Defer({ at, children }: { at: number; children: ReactNode }) {
  return useStage() >= at ? <>{children}</> : null
}
