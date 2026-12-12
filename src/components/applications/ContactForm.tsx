import { useId, useState, type FormEvent } from 'react'
import { CircleAlert, CircleCheck, Loader, Send } from 'lucide-react'
import { site } from '../../data/site'
import { personal } from '../../data/personal'
import { Button } from '../ui/Button'

type Fields = { name: string; email: string; subject: string; message: string }
type Status = { kind: 'idle' } | { kind: 'sending' } | { kind: 'sent'; text: string } | { kind: 'handoff'; text: string } | { kind: 'error'; text: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export function validate(f: Fields): Partial<Record<keyof Fields, string>> {
  const e: Partial<Record<keyof Fields, string>> = {}
  if (!f.name.trim()) e.name = 'Enter your name.'
  if (!f.email.trim()) e.email = 'Enter your email so I can reply.'
  else if (!EMAIL_RE.test(f.email.trim())) e.email = 'Enter a valid email address, like name@example.com.'
  if (!f.subject.trim()) e.subject = 'Add a subject.'
  if (f.message.trim().length < 10) e.message = 'Write a message of at least 10 characters.'
  return e
}

/** How the form delivers, stated honestly to the visitor. */
export const deliveryMode = site.contactEndpoint ? 'endpoint' : personal.contact.email ? 'mailto' : 'none'

export function ContactForm() {
  const id = useId()
  const [f, setF] = useState<Fields>({ name: '', email: '', subject: '', message: '' })
  const [touched, setTouched] = useState<Partial<Record<keyof Fields, boolean>>>({})
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const errors = validate(f)

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }))
  const show = (k: keyof Fields) => touched[k] && errors[k]

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched({ name: true, email: true, subject: true, message: true })
    if (Object.keys(errors).length) {
      document.getElementById(`${id}-${Object.keys(errors)[0]}`)?.focus()
      return
    }
    if (deliveryMode === 'none') {
      setStatus({ kind: 'error', text: 'Messaging is not set up yet, so nothing was sent. Please use LinkedIn or the details on this page.' })
      return
    }
    if (deliveryMode === 'mailto') {
      const body = `${f.message.trim()}\n\n${f.name.trim()} <${f.email.trim()}>`
      window.location.href = `mailto:${personal.contact.email}?subject=${encodeURIComponent(f.subject.trim())}&body=${encodeURIComponent(body)}`
      setStatus({ kind: 'handoff', text: 'Your email app should open with this message ready. It is sent when you press Send there.' })
      return
    }
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(site.contactEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ name: f.name.trim(), email: f.email.trim(), subject: f.subject.trim(), message: f.message.trim() }),
      })
      if (!res.ok) throw new Error(String(res.status))
      setStatus({ kind: 'sent', text: `Message sent. I will reply to ${f.email.trim()}.` })
      setF({ name: '', email: '', subject: '', message: '' })
      setTouched({})
    } catch {
      setStatus({ kind: 'error', text: 'The message could not be sent. Check your connection and try again.' })
    }
  }

  const field = 'w-full rounded-control border bg-raised px-3 text-base outline-none focus-visible:border-accent focus-visible:outline-none light:bg-white'
  const border = (k: keyof Fields) => (show(k) ? 'border-danger' : 'border-line-strong')

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-3" aria-describedby={`${id}-delivery`}>
      {(['name', 'email', 'subject'] as const).map((k) => (
        <div key={k}>
          <label htmlFor={`${id}-${k}`} className="mb-1 block text-sm font-medium">
            {k === 'name' ? 'Your name' : k === 'email' ? 'Your email' : 'Subject'}
          </label>
          <input
            id={`${id}-${k}`}
            type={k === 'email' ? 'email' : 'text'}
            autoComplete={k === 'name' ? 'name' : k === 'email' ? 'email' : 'off'}
            required
            value={f[k]}
            onChange={set(k)}
            onBlur={() => setTouched((t) => ({ ...t, [k]: true }))}
            aria-invalid={!!show(k)}
            aria-describedby={show(k) ? `${id}-${k}-err` : undefined}
            className={`h-9 ${field} ${border(k)}`}
          />
          {show(k) && (
            <p id={`${id}-${k}-err`} className="mt-1 text-xs text-danger">
              {errors[k]}
            </p>
          )}
        </div>
      ))}
      <div>
        <label htmlFor={`${id}-message`} className="mb-1 block text-sm font-medium">
          Message
        </label>
        <textarea
          id={`${id}-message`}
          required
          rows={6}
          value={f.message}
          onChange={set('message')}
          onBlur={() => setTouched((t) => ({ ...t, message: true }))}
          aria-invalid={!!show('message')}
          aria-describedby={show('message') ? `${id}-message-err` : undefined}
          className={`resize-y py-2 ${field} ${border('message')}`}
        />
        {show('message') && (
          <p id={`${id}-message-err`} className="mt-1 text-xs text-danger">
            {errors.message}
          </p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" variant="primary" disabled={status.kind === 'sending'}>
          {status.kind === 'sending' ? <Loader size={14} className="animate-spin" aria-hidden /> : <Send size={14} aria-hidden />}
          {status.kind === 'sending' ? 'Sending' : deliveryMode === 'mailto' ? 'Open in email app' : 'Send message'}
        </Button>
        <p id={`${id}-delivery`} className="text-xs text-ink-3">
          {deliveryMode === 'endpoint'
            ? 'Sends straight to my inbox.'
            : deliveryMode === 'mailto'
              ? 'Opens your email app with the message filled in.'
              : 'Placeholder: set contactEndpoint or contact.email to enable sending.'}
        </p>
      </div>

      <div aria-live="polite">
        {(status.kind === 'sent' || status.kind === 'handoff') && (
          <p className="flex items-start gap-2 rounded-control bg-[color-mix(in_srgb,var(--success)_14%,transparent)] px-3 py-2 text-sm text-success">
            <CircleCheck size={16} className="mt-0.5 shrink-0" aria-hidden /> {status.text}
          </p>
        )}
        {status.kind === 'error' && (
          <p className="flex items-start gap-2 rounded-control bg-[color-mix(in_srgb,var(--danger)_14%,transparent)] px-3 py-2 text-sm text-danger" role="alert">
            <CircleAlert size={16} className="mt-0.5 shrink-0" aria-hidden /> {status.text}
          </p>
        )}
      </div>
    </form>
  )
}
