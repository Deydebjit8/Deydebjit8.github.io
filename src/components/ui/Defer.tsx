import { Suspense, use, type ReactNode } from 'react'
import { PRERENDERED, isOpen, useStage, whenOpen } from '../../lib/stages'

type Props = { at: number; children: ReactNode }

/** A page rendered from scratch: nothing until slot `at`, then the children. */
function Staged({ at, children }: Props) {
  return useStage() >= at ? <>{children}</> : null
}

/** Waits for block `at` by suspending, which keeps a dehydrated block's HTML exactly as the server wrote it. */
function Gate({ at, children }: Props) {
  if (!isOpen(at)) use(whenOpen(at))
  return <>{children}</>
}

/**
 * A prerendered page: the block is already in the HTML. React leaves it alone until block `at` is needed (it nears the
 * viewport or is touched, see lib/stages.ts), then attaches to it. Without this boundary React would attach to every
 * block in a single long task.
 */
function Hydrated({ at, children }: Props) {
  return (
    <Suspense fallback={null}>
      <Gate at={at}>{children}</Gate>
    </Suspense>
  )
}

/** Renders its children from slot `at` on (see lib/stages.ts). */
export const Defer = PRERENDERED ? Hydrated : Staged
