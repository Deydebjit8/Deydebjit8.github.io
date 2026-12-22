import { useEffect, useRef, useState, type FormEvent } from 'react'
import { profile } from '../data/resume'
import { IconMail } from './ui/Icons'

/**
 * A static site has no server, so the message is handed to FormSubmit (formsubmit.co), a form-to-email relay that
 * forwards it to my inbox. Nothing is stored here. If the relay cannot be reached the visitor keeps what they typed and
 * gets plain email links instead, so a message is never lost to a network error.
 */
const ENDPOINT = `https://formsubmit.co/ajax/${profile.email}`
const TIMEOUT_MS = 10_000

type Status = 'idle' | 'sending' | 'sent' | 'failed'
type Reply = { success?: boolean | string } | null

export function MessageForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')
  const [trap, setTrap] = useState('') // hidden field: people never fill it, simple bots do
  const [status, setStatus] = useState<Status>('idle')
  const doneRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const wasSent = useRef(false)

  // The form disappears once the message is sent, so keyboard and screen-reader users are moved to the confirmation,
  // and back to the first field when they choose to write another message.
  useEffect(() => {
    if (status === 'sent') {
      wasSent.current = true
      doneRef.current?.focus()
    } else if (status === 'idle' && wasSent.current) {
      wasSent.current = false
      nameRef.current?.focus()
    }
  }, [status])

  const subject = `Portfolio message from ${name.trim() || 'a visitor'}`
  const body = `${message.trim()}\n\n${name.trim()}${email.trim() ? `\n${email.trim()}` : ''}`
  const mailtoHref = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${profile.email}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (status === 'sending') return
    if (trap) {
      setStatus('sent') // a bot filled the hidden field: look like success and send nothing
      return
    }
    setStatus('sending')
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          message: message.trim(),
          _subject: subject,
          _template: 'table',
          _captcha: 'false',
        }),
        signal: controller.signal,
      })
      const reply: Reply = await res.json().catch(() => null)
      setStatus(res.ok && (reply?.success === true || reply?.success === 'true') ? 'sent' : 'failed')
    } catch {
      setStatus('failed')
    } finally {
      window.clearTimeout(timer)
    }
  }

  const another = () => {
    setName('')
    setEmail('')
    setMessage('')
    setStatus('idle')
  }

  if (status === 'sent') {
    const first = name.trim().split(/\s+/)[0]
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="max-w-[40rem] outline-none">
        <h3 className="font-display text-[1.6rem] leading-tight tracking-[-0.01em]">Message sent</h3>
        <p className="mt-2 text-[0.95rem] text-fg-3">
          {first ? `Thank you, ${first}.` : 'Thank you.'} Your message is in my inbox.
        </p>
        <button type="button" onClick={another} className="btn btn-line mt-6">
          Write another message
        </button>
      </div>
    )
  }

  const sending = status === 'sending'
  return (
    <form onSubmit={submit} aria-busy={sending} className="max-w-[40rem]">
      <h3 className="font-display text-[1.6rem] leading-tight tracking-[-0.01em]">Send a message</h3>
      <p className="mt-2 text-[0.95rem] text-fg-3">
        It goes straight to my inbox through FormSubmit, a form-to-email service. This site stores nothing.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-[0.92rem] text-fg-3">
          Your name
          <input
            ref={nameRef}
            required
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="field mt-1.5"
          />
        </label>
        <label className="block text-[0.92rem] text-fg-3">
          Your email
          <input
            required
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="field mt-1.5"
          />
        </label>
      </div>
      <label className="mt-4 block text-[0.92rem] text-fg-3">
        Message
        <textarea
          required
          name="message"
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          className="field mt-1.5 resize-y"
        />
      </label>
      <div hidden>
        <label>
          Leave this field empty
          <input type="text" name="website" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
        </label>
      </div>
      <button type="submit" disabled={sending} className="btn btn-solid mt-6">
        <IconMail className="h-[1.1rem] w-[1.1rem]" />
        {sending ? 'Sending…' : 'Send message'}
      </button>
      {status === 'failed' && (
        <div role="alert" className="mt-6 rounded-xl border border-line p-4">
          <p className="font-medium text-fg">The message could not be sent from here.</p>
          <p className="mt-1 text-[0.95rem] text-fg-3">
            Your text is still in the form. Try again, or send it from your own email.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
            <a href={mailtoHref} className="btn btn-line btn-sm">
              Open email app
            </a>
            <a href={gmailHref} target="_blank" rel="noopener noreferrer" className="ext relative">
              Open in Gmail
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>
      )}
    </form>
  )
}
