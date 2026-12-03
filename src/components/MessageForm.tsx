import { useState, type FormEvent } from 'react'
import { profile } from '../data/resume'
import { IconMail } from './ui/Icons'

/**
 * A static site has no server, so this opens the visitor's own email app with the message already written.
 * Nothing is sent or stored by the site.
 */
export function MessageForm() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [message, setMessage] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const subject = `Message from ${name.trim() || 'your portfolio'}`
    const body = `${message.trim()}\n\n${name.trim()}${email.trim() ? `\n${email.trim()}` : ''}`
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  return (
    <form onSubmit={submit} className="max-w-[40rem]">
      <h3 className="font-display text-[1.6rem] leading-tight tracking-[-0.01em]">Send a message</h3>
      <p className="mt-2 text-[0.95rem] text-fg-3">Opens your email app with the message ready to send.</p>
      <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-[0.92rem] text-fg-3">
          Your name
          <input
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
      <button type="submit" className="btn btn-solid mt-6">
        <IconMail className="h-[1.1rem] w-[1.1rem]" />
        Write email
      </button>
    </form>
  )
}
