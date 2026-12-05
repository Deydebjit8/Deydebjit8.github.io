import { useEffect, useState } from 'react'
import { focusAreas } from '../data/resume'

/**
 * Types out the areas the resume's summary names ("academic project and internship experience in ..."), one after another.
 * Screen readers get the whole list at once; reduced-motion users get it as still text.
 * The label sits on its own line and the typed line keeps its height, so nothing below it moves while it types.
 */
export function TypedRoles() {
  const [text, setText] = useState('')
  const [still, setStill] = useState(false)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStill(true)
      return
    }
    let word = 0
    let chars = 0
    let deleting = false
    let timer = 0
    const tick = () => {
      const full = focusAreas[word]
      chars += deleting ? -1 : 1
      setText(full.slice(0, chars))
      let wait = deleting ? 28 : 62
      if (!deleting && chars === full.length) {
        deleting = true
        wait = 1700
      } else if (deleting && chars === 0) {
        deleting = false
        word = (word + 1) % focusAreas.length
        wait = 380
      }
      timer = window.setTimeout(tick, wait)
    }
    timer = window.setTimeout(tick, 900)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <p className="hero-typed mt-4">
      <span className="sr-only">Experience in {focusAreas.join(', ')}.</span>
      <span aria-hidden="true" className="flex flex-col min-[380px]:flex-row min-[380px]:items-baseline min-[380px]:gap-x-2.5">
        <span className="mono shrink-0 text-fg-3">Experience in</span>
        <span className="mt-1 min-h-[1.7em] min-w-0 text-[1.06rem] text-fg min-[380px]:mt-0 md:text-[1.15rem]">
          {still ? focusAreas.join(', ') : text}
          {still ? null : <span className="caret" />}
        </span>
      </span>
    </p>
  )
}
