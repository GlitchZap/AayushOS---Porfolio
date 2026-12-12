import { ArrowLeft, Download, ExternalLink } from 'lucide-react'
import { useExitApp } from '../../os/windows'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import { site } from '../../data/site'
import { personal } from '../../data/personal'
import { experience } from '../../data/experience'
import { projects } from '../../data/projects'
import { tech, techCategories } from '../../data/skills'
import { achievements } from '../../data/achievements'
import { certifications } from '../../data/certifications'
import { Button, buttonClass } from '../ui/Button'
import { PlaceholderNote } from '../ui/Placeholder'

export function ResumeActions({ compact = false }: { compact?: boolean }) {
  const pdf = site.resumePdf
  if (!pdf) {
    return (
      <span className="flex items-center gap-2">
        <span className={buttonClass('primary', compact ? 'md' : 'lg', 'pointer-events-none opacity-45')} aria-disabled="true">
          <Download size={15} aria-hidden /> Download resume
        </span>
        <span className="text-xs text-ink-3">PDF not added yet</span>
      </span>
    )
  }
  return (
    <span className="flex flex-wrap items-center gap-2">
      <a href={pdf} download className={buttonClass('primary', compact ? 'md' : 'lg')}>
        <Download size={15} aria-hidden /> Download resume
      </a>
      <a href={pdf} target="_blank" rel="noopener noreferrer" className={buttonClass('secondary', compact ? 'md' : 'lg')}>
        <ExternalLink size={14} aria-hidden /> Open in new tab
      </a>
    </span>
  )
}

const H = ({ children }: { children: string }) => <h3 className="mt-6 mb-2 border-b border-[#d9dde4] pb-1 text-[13px] font-semibold tracking-wide text-[#1f66d6]">{children}</h3>

/** A document-viewer rendering of the resume, built from the same data as everything else. */
export default function Resume() {
  const exit = useExitApp()
  const phone = useMediaQuery('(max-width: 767px)') // the phone shell has its own back button
  const c = personal.contact
  const edu = personal.education

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center gap-2 border-b border-line px-3 py-2">
        {!phone && (
          <Button variant="ghost" size="sm" onClick={() => exit('resume')}>
            <ArrowLeft size={14} aria-hidden /> Back to Desktop
          </Button>
        )}
        <span className="flex-1" />
        <ResumeActions compact />
      </div>
      {!site.resumePdf && (
        <PlaceholderNote className="mx-3 mt-3 shrink-0">
          Put the PDF at public/resume/Aayush-Kumar-Resume.pdf and set resumePdf in src/data/site.ts. The page below is the in-app version, generated from your data.
        </PlaceholderNote>
      )}
      <div className="scroll-area min-h-0 flex-1 bg-fill p-3 @2xl:p-6">
        <article
          aria-label="Resume"
          className="mx-auto max-w-[680px] bg-white px-7 py-8 text-[13px] leading-[1.55] text-[#1b1e25] shadow-[0_1px_3px_rgb(0_0_0/0.2),0_10px_30px_-10px_rgb(0_0_0/0.35)] @2xl:px-12 @2xl:py-11"
        >
          <header>
            <h2 className="text-[26px] leading-tight font-semibold tracking-tight">{personal.name}</h2>
            <p className="mt-1 text-[#4f5663]">{personal.roles.slice(1).join(', ')}</p>
            <p className="mt-1 text-[12px] text-[#4f5663]">
              {[personal.location, c.email || 'email to be added', c.linkedin || 'LinkedIn to be added', c.github || 'GitHub to be added'].join('  |  ')}
            </p>
          </header>

          <H>Summary</H>
          <p>{personal.summary}</p>

          <H>Education</H>
          <div className="flex flex-wrap justify-between gap-x-4">
            <p className="font-semibold">{edu.institution}</p>
            <p className="text-[#4f5663] tabular-nums">{edu.period}</p>
          </div>
          <p>
            {edu.degree}. CGPA {edu.cgpa} / {edu.cgpaScale}
          </p>

          <H>Experience</H>
          <div className="space-y-4">
            {experience.map((e) => (
              <div key={e.id}>
                <div className="flex flex-wrap justify-between gap-x-4">
                  <p className="font-semibold">
                    {e.role}, {e.organization}
                  </p>
                  <p className="text-[#4f5663] tabular-nums">{e.period}</p>
                </div>
                {e.location && <p className="text-[12px] text-[#4f5663]">{e.location}</p>}
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {e.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <H>Projects</H>
          <div className="space-y-2.5">
            {projects.map((p) => (
              <div key={p.id}>
                <p>
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-[#4f5663]">, {p.categoryLabel}</span>
                </p>
                <p>{p.summary}</p>
              </div>
            ))}
          </div>

          <H>Skills</H>
          <dl className="grid grid-cols-[max-content_1fr] gap-x-4 gap-y-1">
            {techCategories.map((cat) => (
              <div key={cat} className="contents">
                <dt className="font-semibold">{cat}</dt>
                <dd>
                  {tech
                    .filter((t) => t.categories.includes(cat))
                    .map((t) => t.name)
                    .join(', ')}
                </dd>
              </div>
            ))}
          </dl>

          <H>Certifications</H>
          <ul className="list-disc space-y-0.5 pl-4">
            {certifications.map((x) => (
              <li key={x.id}>
                {x.title}, {x.organization}
                {x.result && ` (${x.result})`}
              </li>
            ))}
          </ul>

          <H>Achievements</H>
          <ul className="list-disc space-y-0.5 pl-4">
            {achievements.map((a) => (
              <li key={a.id}>
                {a.title}: {a.result}
              </li>
            ))}
          </ul>
        </article>
      </div>
    </div>
  )
}
