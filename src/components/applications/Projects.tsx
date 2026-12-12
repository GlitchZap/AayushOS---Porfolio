import { useOpenApp } from '../../os/windows'
import { flagship, projects } from '../../data/projects'
import { ProjectIcon, projectTint } from '../ui/Icons'
import { Button, Tag } from '../ui/Button'
import { AppStoreBadge, TechList } from './shared'

/** A curated showcase. Finder is for browsing; this is for reading in order of importance. */
export default function Projects() {
  const openApp = useOpenApp()
  const [a, b] = projectTint(flagship.id)
  const rest = projects.filter((p) => !p.flagship)

  return (
    <div className="scroll-area h-full">
      <div className="space-y-6 p-5 @3xl:p-7">
        <article
          className="overflow-hidden rounded-[14px] border border-line p-6 @3xl:p-8"
          style={{ background: `linear-gradient(150deg, ${a}38, ${b}1f 60%, transparent)` }}
        >
          <div className="flex flex-col gap-5 @2xl:flex-row @2xl:items-center">
            <ProjectIcon project={flagship} size={88} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap gap-2">
                <Tag tone="amber">Flagship project</Tag>
                <Tag tone="accent">{flagship.status}</Tag>
              </div>
              <h2 className="display mt-2 text-3xl">{flagship.name}</h2>
              <p className="mt-1 text-sm text-ink-2">{flagship.categoryLabel}</p>
            </div>
          </div>
          <p className="mt-5 max-w-[58ch] text-lg leading-relaxed">{flagship.summary}</p>
          <div className="mt-4">
            <TechList ids={flagship.tech} size="sm" />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Button variant="primary" size="lg" onClick={() => openApp('project', { projectId: flagship.id })}>
              Read the case study
            </Button>
            <AppStoreBadge url={flagship.links.appStore} />
          </div>
        </article>

        <section aria-labelledby="more-projects">
          <h2 id="more-projects" className="heading mb-3 text-lg">
            More projects
          </h2>
          <ul className="grid gap-3 @2xl:grid-cols-2">
            {rest.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => openApp('project', { projectId: p.id })}
                  className="flex h-full w-full flex-col gap-3 rounded-panel border border-line bg-fill p-4 text-left hover:border-line-strong hover:bg-fill-2"
                >
                  <span className="flex items-center gap-3">
                    <ProjectIcon project={p} size={44} />
                    <span className="min-w-0">
                      <span className="block text-base font-semibold">{p.name}</span>
                      <span className="block text-xs text-ink-2">{p.categoryLabel}</span>
                    </span>
                  </span>
                  <span className="text-sm leading-relaxed text-ink-2">{p.summary}</span>
                  {(p.status || p.context) && (
                    <span className="flex flex-wrap gap-1.5">
                      {p.status && <Tag tone="accent">{p.status}</Tag>}
                      {p.context && <Tag>{p.context}</Tag>}
                    </span>
                  )}
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
