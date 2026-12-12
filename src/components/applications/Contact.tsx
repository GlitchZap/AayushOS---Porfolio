import { useState } from 'react'
import { Check, Copy, ExternalLink, Mail, MapPin } from 'lucide-react'
import { personal } from '../../data/personal'
import { copyText } from '../../os/ui'
import { GithubMark, LinkedinMark } from '../ui/Icons'
import { ContactForm } from './ContactForm'

export function ContactMethods() {
  const c = personal.contact
  const [copied, setCopied] = useState(false)
  const rows = [
    { key: 'email', label: 'Email', value: c.email, href: c.email ? `mailto:${c.email}` : '', icon: <Mail size={16} aria-hidden /> },
    { key: 'linkedin', label: 'LinkedIn', value: c.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: c.linkedin, icon: <LinkedinMark size={15} /> },
    { key: 'github', label: 'GitHub', value: c.github.replace(/^https?:\/\/(www\.)?/, ''), href: c.github, icon: <GithubMark size={15} /> },
  ]
  return (
    <ul className="space-y-1">
      {rows.map((r) => (
        <li key={r.key} className="flex items-center gap-3 rounded-[8px] p-2">
          <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-fill-2 text-ink-2">{r.icon}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs text-ink-3">{r.label}</span>
            {r.href ? (
              <a href={r.href} {...(r.key === 'email' ? {} : { target: '_blank', rel: 'noopener noreferrer' })} className="flex items-center gap-1 truncate text-sm font-medium text-accent hover:underline">
                {r.value}
                {r.key !== 'email' && <ExternalLink size={11} className="shrink-0" aria-hidden />}
              </a>
            ) : (
              <span className="block text-sm text-ink-3 italic">Not added yet</span>
            )}
          </span>
          {r.key === 'email' && c.email && (
            <button
              type="button"
              aria-label="Copy email address"
              onClick={async () => {
                if (await copyText(c.email)) {
                  setCopied(true)
                  window.setTimeout(() => setCopied(false), 1600)
                }
              }}
              className="grid size-7 place-items-center rounded-[6px] text-ink-2 hover:bg-fill-2"
            >
              {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
            </button>
          )}
        </li>
      ))}
      <li className="flex items-center gap-3 rounded-[8px] p-2">
        <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-fill-2 text-ink-2">
          <MapPin size={16} aria-hidden />
        </span>
        <span>
          <span className="block text-xs text-ink-3">Location</span>
          <span className="block text-sm font-medium">{personal.location}</span>
        </span>
      </li>
    </ul>
  )
}

/** Mail-style: where to reach me on the left, a new message on the right. */
export default function Contact() {
  return (
    <div className="flex h-full flex-col @2xl:flex-row">
      <aside className="shrink-0 border-b border-line bg-fill/60 p-3 @2xl:w-64 @2xl:border-r @2xl:border-b-0">
        <p className="px-2 pt-1 pb-2 text-xs font-semibold text-ink-3">Reach me</p>
        <ContactMethods />
      </aside>
      <section aria-labelledby="new-message" className="scroll-area min-h-0 flex-1 p-5 @3xl:p-7">
        <h2 id="new-message" className="heading text-xl">
          New message
        </h2>
        <p className="mt-1 mb-5 text-sm text-ink-2">
          To: <span className="font-medium text-ink">{personal.name}</span>
        </p>
        <ContactForm />
      </section>
    </div>
  )
}
