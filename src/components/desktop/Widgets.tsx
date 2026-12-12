import { FolderOpen, IdCard } from 'lucide-react'
import { personal } from '../../data/personal'
import { flagship } from '../../data/projects'
import { experience } from '../../data/experience'
import { useWindowActions } from '../../os/windows'
import { keyLabel, navigate } from '../../hooks/useSystem'
import { Button, LinkButton, Tag } from '../ui/Button'
import { ProjectIcon } from '../ui/Icons'

const infosys = experience.find((e) => e.id === 'infosys')!
const program = experience.find((e) => e.id === 'apple-program')!

/** Desktop widgets: who this is, and the flagship project, readable without opening anything. */
export function Widgets({ compact }: { compact: boolean }) {
  const { open } = useWindowActions()
  const edu = personal.education

  return (
    <aside aria-label="Desktop widgets" className="absolute top-11 left-5 flex w-[344px] flex-col gap-3">
      <section className="material-window rounded-[18px] p-5 shadow-[var(--window-shadow-idle)]">
        <p className="text-xs text-ink-2">Welcome to Aayush OS</p>
        <div className="mt-3 flex items-center gap-3.5">
          <img src={personal.photo.small} alt={personal.photo.alt} width={64} height={64} className="size-16 shrink-0 rounded-full bg-[#3f7fd3] object-cover" />
          <div className="min-w-0">
            <h1 className="display text-2xl">{personal.name}</h1>
            <p className="mt-0.5 text-sm text-ink-2">iOS and full-stack developer</p>
          </div>
        </div>
        <p className="mt-3.5 text-sm leading-relaxed text-ink">{personal.headline}</p>
        <dl className="mt-3.5 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-sm">
          <dt className="text-ink-3">Studying</dt>
          <dd>
            B.Tech CSE, {edu.short}, {edu.period}
          </dd>
          <dt className="text-ink-3">CGPA</dt>
          <dd className="font-semibold tabular-nums">
            {edu.cgpa} / {edu.cgpaScale}
          </dd>
          <dt className="text-ink-3">Internship</dt>
          <dd>
            {infosys.role}, {infosys.organization}
          </dd>
          <dt className="text-ink-3">Program</dt>
          <dd>
            {program.organization} {program.role}
          </dd>
        </dl>
        <div className="mt-4 flex gap-2">
          <Button variant="primary" onClick={() => open('finder', { location: 'all' })}>
            <FolderOpen size={14} aria-hidden /> Open Finder
          </Button>
          <LinkButton
            href="/recruiter"
            onClick={(e) => {
              e.preventDefault()
              navigate('/recruiter')
            }}
          >
            <IdCard size={14} aria-hidden /> Recruiter View
          </LinkButton>
        </div>
        <p className="mt-3.5 border-t border-line pt-3 text-xs leading-relaxed text-ink-2">
          Double-click a desktop icon to open it. Press <kbd className="font-sans font-semibold text-ink">{keyLabel('cmd', 'K')}</kbd> to search everything.
        </p>
      </section>

      {!compact && (
        <section className="material-window rounded-[18px] p-4 shadow-[var(--window-shadow-idle)]">
          <div className="flex items-start gap-3">
            <ProjectIcon project={flagship} size={48} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h2 className="heading text-lg">{flagship.name}</h2>
                <Tag tone="amber">Flagship</Tag>
              </div>
              <p className="text-xs text-ink-2">{flagship.status}</p>
            </div>
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-ink-2">{flagship.summary}</p>
          <Button className="mt-3" onClick={() => open('project', { projectId: flagship.id })}>
            Read the case study
          </Button>
        </section>
      )}
    </aside>
  )
}
