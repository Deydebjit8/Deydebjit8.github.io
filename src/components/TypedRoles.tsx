import { useEffect, useState } from 'react'
import { focusAreas } from '../data/resume'

/**
 * Types out the resume's "hands-on experience in ..." areas, one after another.
 * Screen readers get the whole list at once; reduced-motion users get it as still text.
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
    <p className="hero-typed mt-3 min-h-[1.7em] text-[1.06rem] text-fg-2 md:text-[1.15rem]">
      <span className="sr-only">Hands-on with {focusAreas.join(', ')}.</span>
      <span aria-hidden="true">
        Hands-on with{' '}
        <span className="text-fg">{still ? focusAreas.join(', ') : text}</span>
        {still ? null : <span className="caret" />}
      </span>
    </p>
  )
}
