import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { ExternalLink, Globe, Menu, X } from 'lucide-react'
import { personal } from '../../data/personal'
import { experience } from '../../data/experience'
import { flagship, projects } from '../../data/projects'
import { tech, techCategories } from '../../data/skills'
import { achievements } from '../../data/achievements'
import { certifications } from '../../data/certifications'
import { navigate } from '../../hooks/useSystem'
import { useSettings } from '../../os/settings'
import { AKLogo } from '../ui/AKLogo'
import { buttonClass, Tag } from '../ui/Button'
import { GithubMark, LinkedinMark, ProjectIcon, TechIcon } from '../ui/Icons'
import { AppStoreBadge, TechList } from '../applications/shared'
import { ResumeActions } from '../applications/Resume'
import { ContactMethods } from '../applications/Contact'
import { ContactForm } from '../applications/ContactForm'

/** In-app link that still works as a plain link without JavaScript. */
function AppLink({ to, className, children }: { to: string; className: string; children: ReactNode }) {
  const go = (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    e.preventDefault()
    navigate(to)
  }
  return (
    <a href={to} onClick={go} className={className}>
      {children}
    </a>
  )
}

function Row({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="grid scroll-mt-24 gap-x-10 gap-y-4 border-t border-line py-10 tablet:grid-cols-[168px_1fr]">
      <h2 id={`${id}-h`} className="heading text-lg tablet:pt-0.5">
        {title}
      </h2>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

function SocialLink({ kind }: { kind: 'github' | 'linkedin' }) {
  const url = personal.contact[kind]
  if (!url) return null
  const label = kind === 'github' ? 'GitHub' : 'LinkedIn'
  return (
    <a href={url} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'lg')}>
      {kind === 'github' ? <GithubMark size={15} /> : <LinkedinMark size={15} />} {label}
    </a>
  )
}

const sections = [
  ['education', 'Education'],
  ['experience', 'Experience'],
  ['projects', 'Projects'],
  ['skills', 'Skills'],
  ['achievements', 'Awards'],
  ['contact', 'Contact'],
] as const
type SectionId = (typeof sections)[number][0]

// Which nav item a section belongs to when it scrolls into view.
const owner: Record<string, SectionId> = {
  education: 'education',
  experience: 'experience',
  projects: 'projects',
  'other-projects': 'projects',
  skills: 'skills',
  achievements: 'achievements',
  resume: 'achievements',
  contact: 'contact',
}

/** Highlights the section currently in the reading band of the scroll container. */
function useActiveSection(root: React.RefObject<HTMLElement | null>) {
  const [active, setActive] = useState<SectionId | null>(null)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]
        if (hit) setActive(owner[hit.target.id] ?? null)
      },
      { root: el, rootMargin: '-30% 0px -60% 0px' },
    )
    Object.keys(owner).forEach((id) => {
      const s = el.querySelector(`#${id}`)
      if (s) io.observe(s)
    })
    const top = () => {
      if (el.scrollTop < 120) setActive(null)
    }
    el.addEventListener('scroll', top, { passive: true })
    return () => {
      io.disconnect()
      el.removeEventListener('scroll', top)
    }
  }, [root])
  return active
}

function NavBar({ active }: { active: SectionId | null }) {
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        menuButton.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="glass mx-auto flex h-14 max-w-[1080px] items-center gap-2 rounded-[20px] pr-2 pl-4">
        <a href="#top" className="flex shrink-0 items-center gap-2 text-sm font-semibold" onClick={() => setOpen(false)}>
          <AKLogo size={22} className="text-accent" title="Aayush Kumar" />
          <span className="max-[330px]:hidden">{personal.name}</span>
        </a>
        <nav aria-label="Sections" className="ml-4 hidden flex-1 items-center gap-0.5 desk:flex">
          {sections.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              aria-current={active === id ? 'location' : undefined}
              className={`relative rounded-[10px] px-3 py-1.5 text-sm font-medium transition-colors ${active === id ? 'text-ink' : 'text-ink-2 hover:text-ink'}`}
            >
              {active === id && (
                <motion.span layoutId="nav-active" transition={{ type: 'spring', bounce: 0, duration: 0.35 }} className="absolute inset-0 rounded-[10px] bg-fill-2" aria-hidden />
              )}
              <span className="relative">{label}</span>
            </a>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1.5">
          <a href="#resume" className={buttonClass('ghost', 'md', 'max-tablet:hidden')}>
            Resume
          </a>
          <AppLink to="/" className={buttonClass('primary', 'md', 'max-tablet:hidden')}>
            Open Aayush OS
          </AppLink>
          <button
            ref={menuButton}
            type="button"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            aria-controls="recruiter-menu"
            onClick={() => setOpen((v) => !v)}
            className="grid size-10 place-items-center rounded-[12px] text-ink hover:bg-fill desk:hidden"
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            id="recruiter-menu"
            aria-label="Sections"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.28 }}
            className="material-popover absolute inset-x-3 top-full mx-auto mt-2 max-w-[1080px] origin-top rounded-[20px] p-2 desk:hidden"
          >
            <ul className="grid gap-0.5">
              {sections.map(([id, label]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    onClick={() => setOpen(false)}
                    aria-current={active === id ? 'location' : undefined}
                    className={`flex h-11 items-center rounded-[12px] px-3 text-base font-medium ${active === id ? 'bg-fill-2 text-ink' : 'text-ink-2 hover:bg-fill'}`}
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex gap-2 border-t border-line px-1 pt-3 pb-1 tablet:hidden">
              <a href="#resume" onClick={() => setOpen(false)} className={buttonClass('secondary', 'lg', 'flex-1')}>
                Resume
              </a>
              <AppLink to="/" className={buttonClass('primary', 'lg', 'flex-1')}>
                Open Aayush OS
              </AppLink>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

/** A conventional, single-page résumé of everything in Aayush OS, readable in about 30 seconds. */
export default function RecruiterView() {
  const { settings } = useSettings()
  const scroller = useRef<HTMLDivElement>(null)
  const active = useActiveSection(scroller)
  const edu = personal.education
  const others = projects.filter((p) => !p.flagship)
  const internship = experience.find((e) => e.id === 'infosys')!
  const program = experience.find((e) => e.id === 'apple-program')!

  useEffect(() => {
    const prev = document.title
    document.title = `Recruiter View | ${personal.name}`
    return () => {
      document.title = prev
    }
  }, [])

  const facts: [string, string][] = [
    ['CGPA', `${edu.cgpa} / ${edu.cgpaScale}, ${edu.short}`],
    ['Internship', `${internship.role}, ${internship.organization}`],
    ['Program', `${program.organization}, ${program.selectionStages?.at(-1) ?? program.role}`],
    ['Flagship', `${flagship.name}, ${flagship.status ?? flagship.categoryLabel}`],
  ]

  return (
    <div ref={scroller} className="relative h-full overflow-y-auto bg-surface-solid text-base motion-safe:scroll-smooth" id="top">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-control focus:bg-accent-fill focus:px-3 focus:py-2 focus:text-white">
        Skip to content
      </a>
      {/* The wallpaper fades into the page so the glass navbar has colour to sit on. */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-cover bg-top"
        style={{ backgroundImage: `linear-gradient(to bottom, transparent 30%, var(--surface-solid)), url(/wallpapers/${settings.theme === 'light' ? 'sorbet' : 'flow'}.svg)` }}
        aria-hidden
      />
      <NavBar active={active} />

      <main id="main" className="relative mx-auto max-w-[1080px] px-4 tablet:px-6">
        <section aria-labelledby="name" className="pt-8 pb-10 tablet:pt-12">
          <div className="material-window rounded-[28px] p-6 shadow-[var(--rim),var(--window-shadow-idle)] tablet:p-9">
            <div className="flex flex-col gap-6 tablet:flex-row tablet:items-start">
              <img
                src={personal.photo.small}
                srcSet={`${personal.photo.small} 256w, ${personal.photo.src} 720w`}
                sizes="112px"
                width={112}
                height={112}
                alt={personal.photo.alt}
                className="size-24 shrink-0 rounded-full object-cover shadow-[0_0_0_3px_rgb(255_255_255/0.12)] tablet:size-28"
              />
              <div className="min-w-0">
                <h1 id="name" className="display text-3xl tablet:text-4xl">
                  {personal.name}
                </h1>
                <p className="mt-1 text-lg font-medium text-ink">{personal.headline}</p>
                <p className="mt-3 max-w-[64ch] text-base leading-relaxed text-ink-2">{personal.summary}</p>
                <div className="mt-6 flex flex-wrap items-center gap-2">
                  <a href="#projects" className={buttonClass('primary', 'lg')}>
                    View projects
                  </a>
                  <a href="#contact" className={buttonClass('secondary', 'lg')}>
                    Contact me
                  </a>
                  <SocialLink kind="github" />
                  <SocialLink kind="linkedin" />
                </div>
              </div>
            </div>
            <dl className="mt-8 grid gap-px overflow-hidden rounded-[16px] border border-line bg-line tablet:grid-cols-4">
              {facts.map(([k, v]) => (
                <div key={k} className="bg-surface-solid/70 px-4 py-3">
                  <dt className="text-xs text-ink-3">{k}</dt>
                  <dd className="mt-0.5 text-sm font-semibold">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <Row id="education" title="Education">
          <p className="font-semibold">{edu.institution}</p>
          <p className="text-sm text-ink-2">
            {edu.degree}, {edu.period}
          </p>
          <p className="mt-1 text-sm">
            CGPA <span className="font-semibold">{edu.cgpa}</span> out of {edu.cgpaScale}
          </p>
          <ul className="mt-4 space-y-1 text-sm text-ink-2">
            {personal.schooling.map((s) => (
              <li key={s.detail}>
                {s.school}: {s.detail}
              </li>
            ))}
          </ul>
        </Row>

        <Row id="experience" title="Experience">
          <ol className="relative space-y-8 border-l border-line-strong pl-6">
            {experience.map((e) => (
              <li key={e.id} className="relative">
                <span className="absolute top-1.5 -left-[29px] size-2.5 rounded-full bg-accent shadow-[0_0_0_4px_var(--surface-solid)]" aria-hidden />
                <article>
                  <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                    <h3 className="font-semibold">
                      {e.role}, {e.organization}
                    </h3>
                    <p className="text-sm text-ink-3 tabular-nums">{e.period}</p>
                  </div>
                  <p className="text-sm text-ink-2">
                    {e.kind}
                    {e.location && `, ${e.location}`}
                  </p>
                  {e.selection && <p className="mt-2 text-sm text-ink-2">{e.selection}</p>}
                  <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed marker:text-ink-3">
                    {e.points.map((pt) => (
                      <li key={pt}>{pt}</li>
                    ))}
                  </ul>
                  <div className="mt-3">
                    <TechList ids={e.tech} size="sm" />
                  </div>
                </article>
              </li>
            ))}
          </ol>
        </Row>

        <Row id="projects" title="Flagship project">
          <article className="overflow-hidden rounded-[22px] border border-line bg-fill">
            <div className="p-5 tablet:p-6">
              <div className="flex items-center gap-4">
                <ProjectIcon project={flagship} size={60} />
                <div className="min-w-0">
                  <h3 className="display text-2xl">{flagship.name}</h3>
                  <p className="text-sm text-ink-2">{flagship.categoryLabel}</p>
                </div>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {flagship.status && <Tag tone="accent">{flagship.status}</Tag>}
                {flagship.context && <Tag>{flagship.context}</Tag>}
              </div>
              <p className="mt-3 max-w-[64ch] leading-relaxed">{flagship.summary}</p>
              {flagship.role && <p className="mt-2 text-sm text-ink-2">{flagship.role}</p>}
              <ul className="mt-4 grid gap-2 tablet:grid-cols-2">
                {flagship.features.map((f) => (
                  <li key={f.title} className="text-sm">
                    <span className="font-semibold">{f.title}.</span> <span className="text-ink-2">{f.body}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="no-scrollbar flex snap-x gap-4 overflow-x-auto px-5 pb-2 tablet:px-6" tabIndex={0} aria-label={`${flagship.name} screens, scroll sideways`}>
              {flagship.screenshots.map((s) => (
                <figure key={s.caption} className="m-0 flex w-[150px] shrink-0 snap-start flex-col items-center gap-1.5">
                  <img src={s.src} alt={s.caption} loading="lazy" decoding="async" className="h-[288px] w-auto object-contain" />
                  <figcaption className="text-xs text-ink-2">{s.caption}</figcaption>
                </figure>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-2 border-t border-line p-5 tablet:px-6">
              <AppStoreBadge url={flagship.links.appStore} />
              {flagship.links.live && (
                <a href={flagship.links.live} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'lg')}>
                  <Globe size={15} aria-hidden /> {flagship.links.liveLabel ?? 'Website'} <ExternalLink size={12} aria-hidden />
                </a>
              )}
              <AppLink to={`/?open=project:${flagship.id}`} className={buttonClass('ghost', 'lg')}>
                Read the full case study
              </AppLink>
            </div>
          </article>
        </Row>

        <Row id="other-projects" title="Other projects">
          <ul className="grid gap-4 tablet:grid-cols-2">
            {others.map((p) => {
              const shot = p.screenshots.find((s) => s.src && !s.kind)
              return (
                <li key={p.id} className="flex flex-col overflow-hidden rounded-[20px] border border-line bg-fill">
                  {shot && <img src={shot.src} alt={`${p.name}: ${shot.caption}`} loading="lazy" decoding="async" className="aspect-[16/9] w-full border-b border-line object-cover object-top" />}
                  <article className="flex flex-1 flex-col p-4">
                    <div className="flex items-center gap-3">
                      <ProjectIcon project={p} size={36} />
                      <div className="min-w-0">
                        <h3 className="font-semibold">{p.name}</h3>
                        <p className="truncate text-xs text-ink-3">{p.categoryLabel}</p>
                      </div>
                    </div>
                    {p.status && (
                      <div className="mt-2.5">
                        <Tag tone="accent">{p.status}</Tag>
                      </div>
                    )}
                    <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{p.summary}</p>
                    <p className="mt-2 text-xs text-ink-3">{p.tech.map((t) => tech.find((x) => x.id === t)?.name ?? t).join(', ')}</p>
                    <div className="mt-auto flex flex-wrap gap-2 pt-4">
                      {p.links.live && (
                        <a href={p.links.live} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md')}>
                          <Globe size={14} aria-hidden /> Live
                        </a>
                      )}
                      {p.links.github && (
                        <a href={p.links.github} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', 'md')}>
                          <GithubMark size={14} /> GitHub
                        </a>
                      )}
                      <AppLink to={`/?open=project:${p.id}`} className={buttonClass('ghost', 'md')}>
                        Case study
                      </AppLink>
                    </div>
                  </article>
                </li>
              )
            })}
          </ul>
        </Row>

        <Row id="skills" title="Skills">
          <dl className="grid gap-5 tablet:grid-cols-2">
            {techCategories.map((cat) => {
              const items = tech.filter((t) => t.categories.includes(cat))
              if (!items.length) return null
              return (
                <div key={cat}>
                  <dt className="text-sm font-semibold">{cat}</dt>
                  <dd className="mt-2 flex flex-wrap gap-1.5">
                    {items.map((t) => (
                      <span key={t.id} className="inline-flex items-center gap-1.5 rounded-[8px] border border-line bg-fill px-2 py-1 text-xs font-medium">
                        <TechIcon icon={t.icon} size={13} className="text-ink-2" />
                        {t.name}
                      </span>
                    ))}
                  </dd>
                </div>
              )
            })}
          </dl>
        </Row>

        <Row id="achievements" title="Awards and certifications">
          <ul className="grid gap-3 tablet:grid-cols-2">
            {achievements.map((a) => (
              <li key={a.id} className="rounded-[16px] border border-amber/25 bg-amber-soft px-4 py-3">
                <p className="text-sm font-semibold text-amber">{a.result}</p>
                <p className="mt-0.5 text-sm font-semibold">{a.title}</p>
                <p className="mt-1 text-sm text-ink-2">{a.description}</p>
              </li>
            ))}
          </ul>
          <h3 className="mt-8 text-sm font-semibold">Certifications</h3>
          <ul className="mt-2 divide-y divide-line">
            {certifications.map((c) => (
              <li key={c.id} className="flex flex-wrap items-baseline justify-between gap-x-4 py-2.5 text-sm">
                <span className="font-medium">{c.title}</span>
                <span className="text-ink-3">
                  {c.organization}
                  {c.result && `, ${c.result}`}
                </span>
              </li>
            ))}
          </ul>
        </Row>

        <Row id="resume" title="Resume">
          <p className="mb-4 max-w-[60ch] text-sm text-ink-2">The one-page PDF, or the same content laid out in Aayush OS.</p>
          <div className="flex flex-wrap items-center gap-2">
            <ResumeActions />
            <AppLink to="/?open=resume" className={buttonClass('ghost', 'lg')}>
              Read it in Aayush OS
            </AppLink>
          </div>
        </Row>

        <Row id="contact" title="Contact">
          <div className="grid gap-8 desk:grid-cols-[minmax(0,300px)_1fr]">
            <ContactMethods />
            <ContactForm />
          </div>
        </Row>
      </main>

      <footer className="relative border-t border-line">
        <div className="mx-auto flex max-w-[1080px] flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-ink-3 tablet:px-6">
          <p>© {new Date().getFullYear()} {personal.name}</p>
          <AppLink to="/" className="text-accent hover:underline">
            Open Aayush OS, the interactive version of this page
          </AppLink>
        </div>
      </footer>
    </div>
  )
}
