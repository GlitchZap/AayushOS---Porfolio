import { useEffect, useRef } from 'react'
import { useOpenApp } from '../../os/windows'
import { ChevronLeft, ChevronRight, Compass, HandHeart, MessageSquareText, SquareStack, Users, type LucideIcon } from 'lucide-react'
import type { AppProps } from '../../os/registry'
import { getProject, projects } from '../../data/projects'
import type { Project, Screenshot } from '../../data/types'
import { ProjectIcon, projectTint } from '../ui/Icons'
import { BrowserFrame, PhoneFrame } from '../ui/Frames'
import { PlaceholderNote } from '../ui/Placeholder'
import { Tag } from '../ui/Button'
import { AppStoreBadge, Bullets, MissingDetails, ProjectLinks, Prose, Section, TechList } from './shared'

const featureIcons: Record<string, LucideIcon> = {
  'Find Your Flow': Compass,
  ParentPods: Users,
  'Care Cards': SquareStack,
  'AI guidance': MessageSquareText,
  'Requirements interview': HandHeart,
}

function Architecture({ a }: { a: NonNullable<Project['architecture']> }) {
  if (a.shape === 'hub') {
    const [hub, ...spokes] = a.nodes
    return (
      <figure className="m-0">
        <div className="grid items-center gap-3 @xl:grid-cols-[minmax(0,1fr)_40px_minmax(0,1.3fr)]">
          <Node label={hub.label} detail={hub.detail} strong />
          <svg viewBox="0 0 40 120" className="hidden h-[150px] w-10 text-line-strong @xl:block" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
            <path d="M0 60h14M14 20v80M14 20h26M14 60h26M14 100h26" />
          </svg>
          <div className="grid gap-2 border-l border-line-strong pl-3 @xl:border-0 @xl:pl-0">
            {spokes.map((n) => (
              <Node key={n.label} label={n.label} detail={n.detail} />
            ))}
          </div>
        </div>
        {a.note && <figcaption className="mt-3 text-xs text-ink-3">{a.note}</figcaption>}
      </figure>
    )
  }
  return (
    <figure className="m-0">
      <ol className="flex flex-col gap-2 @2xl:flex-row @2xl:items-stretch">
        {a.nodes.map((n, i) => (
          <li key={n.label} className="flex flex-1 flex-col items-stretch gap-2 @2xl:flex-row @2xl:items-center">
            <Node label={n.label} detail={n.detail} />
            {i < a.nodes.length - 1 && (
              <ChevronRight size={16} className="mx-auto shrink-0 rotate-90 text-ink-3 @2xl:rotate-0" aria-hidden />
            )}
          </li>
        ))}
      </ol>
      {a.note && <figcaption className="mt-3 text-xs text-ink-3">{a.note}</figcaption>}
    </figure>
  )
}

function Node({ label, detail, strong }: { label: string; detail: string; strong?: boolean }) {
  return (
    <div className={`flex-1 rounded-panel border px-3 py-2.5 ${strong ? 'border-accent/40 bg-accent-soft' : 'border-line bg-fill'}`}>
      <p className="text-sm font-semibold">{label}</p>
      <p className="text-xs text-ink-2">{detail}</p>
    </div>
  )
}

function Plain({ shot, tall }: { shot: Screenshot; tall?: boolean }) {
  return (
    <figure className={`m-0 flex shrink-0 snap-start flex-col gap-2 ${tall ? 'w-[180px] items-center' : ''}`}>
      <img
        src={shot.src}
        alt={shot.caption}
        loading="lazy"
        decoding="async"
        className={tall ? 'h-[344px] w-auto object-contain drop-shadow-[0_14px_24px_rgb(0_0_0/0.35)]' : 'aspect-[16/10] w-full rounded-panel border border-line object-cover'}
      />
      <figcaption className="text-xs text-ink-2">{shot.caption}</figcaption>
    </figure>
  )
}

function PhoneStrip({ shots, label }: { shots: Screenshot[]; label: string }) {
  return (
    <div className="no-scrollbar -mx-6 flex snap-x snap-mandatory gap-5 overflow-x-auto px-6 pb-2 @3xl:-mx-10 @3xl:px-10" tabIndex={0} aria-label={`${label}, scroll sideways`}>
      {shots.map((s) => (s.framed ? <Plain key={s.caption} shot={s} tall /> : <PhoneFrame key={s.caption} shot={s} width={176} />))}
    </div>
  )
}

function Screens({ project }: { project: Project }) {
  if (project.screenshotKind === 'phone') return <PhoneStrip shots={project.screenshots} label={`${project.name} screens`} />
  return (
    <div className="grid gap-4 @2xl:grid-cols-2">
      {project.screenshots.map((s) => (s.kind === 'photo' ? <Plain key={s.caption} shot={s} /> : <BrowserFrame key={s.caption} shot={s} url={project.links.live} />))}
    </div>
  )
}

function missingFor(p: Project) {
  return [
    !p.problem && 'problem statement',
    !p.solution && !p.vision && 'solution',
    !p.role && 'your role',
    !p.tech.length && 'technologies',
    !p.features.length && 'key features',
  ].filter(Boolean) as string[]
}

function Contributions({ p }: { p: Project }) {
  return (
    <Section title="My contributions">
      {p.contributions.length > 0 && <Bullets items={p.contributions} />}
      {p.contributionsTodo && <PlaceholderNote className={p.contributions.length ? 'mt-3' : ''}>{p.contributionsTodo}</PlaceholderNote>}
    </Section>
  )
}

function Features({ p }: { p: Project }) {
  return (
    <Section title="Key features">
      <dl className="grid gap-x-6 gap-y-4 @2xl:grid-cols-2">
        {p.features.map((f) => {
          const I = featureIcons[f.title]
          return (
            <div key={f.title} className="flex gap-3">
              {I && (
                <span className="grid size-8 shrink-0 place-items-center rounded-[8px] bg-fill-2 text-ink-2">
                  <I size={16} aria-hidden />
                </span>
              )}
              <div>
                <dt className="text-sm font-semibold">{f.title}</dt>
                {f.body && <dd className="mt-0.5 text-sm leading-relaxed text-ink-2">{f.body}</dd>}
              </div>
            </div>
          )
        })}
      </dl>
    </Section>
  )
}

/** ParentBud: the full product case study, in the order the story is told. */
function Flagship({ p }: { p: Project }) {
  const [a, b] = projectTint(p.id)
  return (
    <article>
      <header className="relative overflow-hidden border-b border-line px-6 pt-8 pb-7 @3xl:px-10" style={{ background: `linear-gradient(160deg, ${a}29, ${b}14 55%, transparent)` }}>
        <div className="flex flex-col gap-5 @2xl:flex-row @2xl:items-end">
          <ProjectIcon project={p} size={96} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Tag tone="amber">Flagship project</Tag>
              <Tag tone="accent">{p.status}</Tag>
            </div>
            <h1 className="display mt-2 text-4xl">{p.name}</h1>
            <p className="mt-1 text-sm text-ink-2">{p.categoryLabel}</p>
          </div>
        </div>
        <p className="mt-5 max-w-[60ch] text-lg leading-relaxed">{p.summary}</p>
        <p className="mt-2 text-sm text-ink-2">Developed in the {p.context}.</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <AppStoreBadge url={p.links.appStore} />
          <ProjectLinks project={p} />
        </div>
      </header>
      <div className="space-y-9 px-6 py-8 @3xl:px-10">
        <Section title="Product introduction">
          <Prose>{p.overview}</Prose>
        </Section>
        <div className="grid gap-9 @3xl:grid-cols-2 @3xl:gap-8">
          <Section title="The problem">
            <Prose>{p.problem}</Prose>
          </Section>
          <Section title="Product vision">
            <Prose>{p.vision}</Prose>
          </Section>
        </div>
        <Features p={p} />
        <Section title="Screens">
          <Screens project={p} />
        </Section>
        {p.siteShots && p.links.live && (
          <Section title="Developer website">
            <p className="mb-4 max-w-[60ch] text-sm text-ink-2">
              The team’s site for ParentBud, captured on a phone:{' '}
              <a href={p.links.live} target="_blank" rel="noopener noreferrer" className="text-accent underline-offset-2 hover:underline">
                {p.links.live.replace(/^https?:\/\//, '').replace(/\/$/, '')}
              </a>
            </p>
            <PhoneStrip shots={p.siteShots} label="ParentBud developer website" />
          </Section>
        )}
        {p.architecture && (
          <Section title="Technical architecture">
            <Architecture a={p.architecture} />
          </Section>
        )}
        <Section title="Technology stack">
          <TechList ids={p.tech} />
        </Section>
        <Contributions p={p} />
        <Section title="Development challenges">
          <Bullets items={p.challenges} />
        </Section>
        <Section title="App Store publication">
          <Prose>
            ParentBud is published on the Apple App Store. Getting there meant taking the app past development and through App Store review: answering reviewer feedback and making
            the compliance improvements needed for approval.
          </Prose>
          <div className="mt-4">
            <AppStoreBadge url={p.links.appStore} />
          </div>
        </Section>
        <Section title="Lessons learned">
          <Bullets items={p.learnings} />
        </Section>
      </div>
    </article>
  )
}

function Standard({ p }: { p: Project }) {
  return (
    <article>
      <header className="border-b border-line px-6 pt-7 pb-6 @3xl:px-10">
        <div className="flex items-center gap-4">
          <ProjectIcon project={p} size={64} />
          <div className="min-w-0">
            <h1 className="display text-3xl">{p.name}</h1>
            <p className="mt-1 text-sm text-ink-2">{p.categoryLabel}</p>
          </div>
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {p.status && <Tag tone="accent">{p.status}</Tag>}
          {p.context && <Tag>{p.context}</Tag>}
        </div>
        <p className="mt-4 max-w-[62ch] text-lg leading-relaxed">{p.summary}</p>
        <div className="mt-4">
          <ProjectLinks project={p} />
        </div>
      </header>
      <div className="space-y-9 px-6 py-8 @3xl:px-10">
        <Section title="Overview">
          <Prose>{p.overview}</Prose>
        </Section>
        {(p.problem || p.solution) && (
          <div className="grid gap-9 @3xl:grid-cols-2 @3xl:gap-8">
            {p.problem && (
              <Section title="Problem">
                <Prose>{p.problem}</Prose>
              </Section>
            )}
            {p.solution && (
              <Section title={p.id === 'vibeout' ? 'Concept' : 'Solution'}>
                <Prose>{p.solution}</Prose>
              </Section>
            )}
          </div>
        )}
        {p.role && (
          <Section title="My role">
            <Prose>{p.role}</Prose>
          </Section>
        )}
        <Contributions p={p} />
        {p.tech.length > 0 && (
          <Section title="Technologies">
            <TechList ids={p.tech} />
          </Section>
        )}
        {p.features.length > 0 && (p.id === 'mega-marine' ? (
          <Section title="How it came together">
            <ol className="grid gap-3 @2xl:grid-cols-4">
              {p.features.map((f, i) => (
                <li key={f.title} className="rounded-panel border border-line bg-fill p-3">
                  <span className="text-xs font-semibold text-ink-3 tabular-nums">Step {i + 1}</span>
                  <p className="mt-1 text-sm font-semibold">{f.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-2">{f.body}</p>
                </li>
              ))}
            </ol>
          </Section>
        ) : (
          <Features p={p} />
        ))}
        {p.hardware && (
          <Section title="Hardware">
            <dl className="grid gap-3 @2xl:grid-cols-2">
              {p.hardware.map((h) => (
                <div key={h.name} className="rounded-panel border border-line bg-fill p-3">
                  <dt className="text-sm font-semibold">{h.name}</dt>
                  <dd className="mt-0.5 text-sm text-ink-2">{h.detail}</dd>
                </div>
              ))}
            </dl>
          </Section>
        )}
        {p.architecture && (
          <Section title={p.id === 'vibeout' ? 'Software architecture' : 'Architecture'}>
            <Architecture a={p.architecture} />
          </Section>
        )}
        {p.screenshots.length > 0 && (
          <Section title={p.links.live ? 'Website preview' : 'Screenshots'}>
            <Screens project={p} />
          </Section>
        )}
        {p.challenges.length > 0 && (
          <Section title="Challenges">
            <Bullets items={p.challenges} />
          </Section>
        )}
        {p.learnings.length > 0 && (
          <Section title="Learnings">
            <Bullets items={p.learnings} />
          </Section>
        )}
        <MissingDetails items={missingFor(p)} />
      </div>
    </article>
  )
}

export default function ProjectDetails({ payload }: AppProps) {
  // The project lives in the window payload, so the window title and phone header stay in step.
  const openApp = useOpenApp()
  const id = payload.projectId ?? projects[0].id
  const setId = (projectId: string) => openApp('project', { projectId })
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 })
  }, [id])

  const p = getProject(id) ?? projects[0]
  const i = projects.indexOf(p)
  const prev = projects[(i - 1 + projects.length) % projects.length]
  const next = projects[(i + 1) % projects.length]

  return (
    <div className="flex h-full flex-col">
      <div ref={scroller} className="scroll-area min-h-0 flex-1">
        {p.flagship ? <Flagship p={p} /> : <Standard p={p} />}
      </div>
      <nav aria-label="Other projects" className="flex shrink-0 items-center justify-between border-t border-line px-3 py-2 text-xs">
        <button type="button" onClick={() => setId(prev.id)} className="flex items-center gap-1 rounded-[6px] px-2 py-1 text-ink-2 hover:bg-fill hover:text-ink">
          <ChevronLeft size={14} aria-hidden /> {prev.name}
        </button>
        <span className="text-ink-3 tabular-nums">
          {i + 1} of {projects.length}
        </span>
        <button type="button" onClick={() => setId(next.id)} className="flex items-center gap-1 rounded-[6px] px-2 py-1 text-ink-2 hover:bg-fill hover:text-ink">
          {next.name} <ChevronRight size={14} aria-hidden />
        </button>
      </nav>
    </div>
  )
}
