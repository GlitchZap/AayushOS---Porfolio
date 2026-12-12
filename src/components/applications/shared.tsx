import type { ReactNode } from 'react'
import { ExternalLink, Globe } from 'lucide-react'
import { techById } from '../../data/skills'
import type { Project } from '../../data/types'
import { GithubMark, TechIcon } from '../ui/Icons'
import { PlaceholderNote } from '../ui/Placeholder'
import { buttonClass } from '../ui/Button'

export function Section({ title, children, id, className = '' }: { title: string; children: ReactNode; id?: string; className?: string }) {
  return (
    <section id={id} className={`scroll-mt-4 ${className}`}>
      <h3 className="heading mb-2.5 text-lg">{title}</h3>
      {children}
    </section>
  )
}

export function Prose({ children }: { children: ReactNode }) {
  return <p className="max-w-[64ch] text-base leading-relaxed text-ink-2">{children}</p>
}

export function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="max-w-[64ch] space-y-2">
      {items.map((t) => (
        <li key={t} className="flex gap-2.5 text-base leading-relaxed text-ink-2">
          <span className="mt-[0.7em] size-1 shrink-0 rounded-full bg-ink-3" aria-hidden />
          {t}
        </li>
      ))}
    </ul>
  )
}

export function TechList({ ids, size = 'md' }: { ids: readonly string[]; size?: 'sm' | 'md' }) {
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technologies">
      {ids.map((id) => {
        const t = techById[id]
        if (!t) return null
        return (
          <li
            key={id}
            className={`inline-flex items-center gap-1.5 rounded-tag border border-line bg-fill text-ink ${size === 'sm' ? 'px-1.5 py-0.5 text-xs' : 'px-2 py-1 text-sm'}`}
          >
            <TechIcon icon={t.icon} size={size === 'sm' ? 12 : 14} className="text-ink-2" />
            {t.name}
          </li>
        )
      })}
    </ul>
  )
}

/** App Store badge: a real link when the URL is configured, a labelled placeholder otherwise. */
export function AppStoreBadge({ url }: { url?: string }) {
  const inner = (
    <>
      <TechIcon icon="siApple" size={18} />
      <span className="flex flex-col items-start leading-none">
        <span className="text-[9px] font-medium opacity-80">{url ? 'View on the' : 'Link coming soon'}</span>
        <span className="text-[15px] font-semibold tracking-tight">App Store</span>
      </span>
    </>
  )
  const cls = 'inline-flex h-11 items-center gap-2 rounded-[9px] border border-white/25 bg-black px-3.5 text-white'
  return url ? (
    <a href={url} target="_blank" rel="noopener noreferrer" className={`${cls} hover:bg-[#1a1a1a]`} aria-label="View ParentBud on the App Store">
      {inner}
    </a>
  ) : (
    <span className={`${cls} opacity-60`} role="img" aria-label="App Store link placeholder" title="Add the App Store URL in src/data/projects.ts">
      {inner}
    </span>
  )
}

export function ProjectLinks({ project }: { project: Project }) {
  const { github, live, liveLabel = 'Visit live site' } = project.links
  return (
    <div className="flex flex-wrap items-center gap-2">
      {live && (
        <a href={live} target="_blank" rel="noopener noreferrer" className={buttonClass('primary', 'md')}>
          <Globe size={14} aria-hidden /> {liveLabel} <ExternalLink size={12} aria-hidden />
        </a>
      )}
      {github && (
        <a href={github} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md')}>
          <GithubMark size={14} /> View on GitHub
        </a>
      )}
    </div>
  )
}

export function MissingDetails({ items }: { items: string[] }) {
  if (!items.length) return null
  return <PlaceholderNote>Details still to be added: {items.join(', ')}. Edit src/data/projects.ts.</PlaceholderNote>
}
