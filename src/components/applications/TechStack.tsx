import { useEffect, useMemo, useState } from 'react'
import { Award, BriefcaseBusiness, X } from 'lucide-react'
import type { AppProps } from '../../os/registry'
import { useOpenApp } from '../../os/windows'
import { tech, techById, techCategories } from '../../data/skills'
import type { TechCategory } from '../../data/types'
import { usageFor, usageSummary } from '../../lib/relations'
import { ProjectIcon, TechIcon } from '../ui/Icons'

type Filter = 'All' | TechCategory
const explorable = tech.filter((t) => t.categories.length)

export default function TechStack({ payload, nonce }: AppProps) {
  const openApp = useOpenApp()
  const [filter, setFilter] = useState<Filter>('All')
  const [selected, setSelected] = useState<string | null>(payload.techId ?? null)

  useEffect(() => {
    if (payload.techId) {
      setSelected(payload.techId)
      setFilter('All')
    }
  }, [payload.techId, nonce])

  const groups = useMemo(
    () => (filter === 'All' ? techCategories : [filter]).map((c) => ({ c, items: explorable.filter((t) => t.categories.includes(c)) })),
    [filter],
  )
  const sel = selected ? techById[selected] : null
  const usage = sel ? usageFor(sel.id) : null
  // Technologies that share a project or role with the selection light up.
  const related = useMemo(() => {
    if (!usage) return new Set<string>()
    return new Set([...usage.projects.flatMap((p) => p.tech), ...usage.experience.flatMap((e) => e.tech), ...usage.certifications.flatMap((c) => c.relatedTech)])
  }, [usage])

  return (
    <div className="flex h-full">
      <nav aria-label="Categories" className="hidden w-[188px] shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-fill/60 p-2.5 @3xl:flex">
        {(['All', ...techCategories] as Filter[]).map((c) => (
          <button
            key={c}
            type="button"
            aria-current={filter === c ? 'true' : undefined}
            onClick={() => setFilter(c)}
            className={`flex h-7 items-center justify-between rounded-[6px] px-2 text-left text-sm ${filter === c ? 'bg-fill-2 font-medium' : 'hover:bg-fill'}`}
          >
            {c}
            <span className="text-xs text-ink-3 tabular-nums">{c === 'All' ? explorable.length : explorable.filter((t) => t.categories.includes(c)).length}</span>
          </button>
        ))}
      </nav>

      <div className="flex min-w-0 flex-1 flex-col @4xl:flex-row">
        <div className="scroll-area min-h-0 min-w-0 flex-1 p-4">
          <div className="no-scrollbar -mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 @3xl:hidden">
            {(['All', ...techCategories] as Filter[]).map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={filter === c}
                onClick={() => setFilter(c)}
                className={`shrink-0 rounded-[6px] px-2.5 py-1 text-xs font-medium ${filter === c ? 'bg-accent-fill text-white' : 'bg-fill-2 text-ink-2'}`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mb-4 max-w-[60ch] text-sm text-ink-2">
            Hover for a summary, select one to see where I used it. No skill bars: this is what I have worked with, not a self-rating.
          </p>
          <div className="space-y-5">
            {groups.map(({ c, items }) => (
              <section key={c} aria-labelledby={`cat-${c}`}>
                <h3 id={`cat-${c}`} className="mb-2 text-xs font-semibold text-ink-3">
                  {c}
                </h3>
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2">
                  {items.map((t) => {
                    const isSel = selected === t.id
                    const dim = sel && !isSel && !related.has(t.id)
                    return (
                      <li key={`${c}-${t.id}`}>
                        <button
                          type="button"
                          aria-pressed={isSel}
                          title={[t.description, usageSummary(t.id)].filter(Boolean).join(' ')}
                          onClick={() => setSelected(isSel ? null : t.id)}
                          className={`flex w-full flex-col items-center gap-2 rounded-panel border px-2 py-3 transition-[opacity,background-color,border-color] duration-200 ${
                            isSel ? 'border-accent bg-accent-soft' : related.has(t.id) && sel ? 'border-accent/35 bg-fill' : 'border-line bg-fill hover:border-line-strong hover:bg-fill-2'
                          } ${dim ? 'opacity-45' : ''}`}
                        >
                          <TechIcon icon={t.icon} size={24} className={isSel ? 'text-accent' : 'text-ink'} />
                          <span className="text-center text-xs font-medium">{t.name}</span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </div>

        {sel && usage && (
          <aside
            aria-label={`${sel.name} details`}
            className="max-h-[45%] shrink-0 overflow-y-auto border-t border-line bg-raised p-4 @4xl:max-h-none @4xl:w-72 @4xl:border-t-0 @4xl:border-l"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="grid size-11 place-items-center rounded-[10px] bg-fill-2">
                <TechIcon icon={sel.icon} size={24} />
              </span>
              <button type="button" aria-label="Close details" onClick={() => setSelected(null)} className="grid size-6 place-items-center rounded-[6px] text-ink-3 hover:bg-fill-2">
                <X size={14} aria-hidden />
              </button>
            </div>
            <h3 className="heading mt-3 text-xl">{sel.name}</h3>
            <p className="text-xs text-ink-3">{sel.categories.join(', ')}</p>
            <p className="mt-2 text-sm leading-relaxed text-ink-2">{sel.description}</p>

            <h4 className="mt-5 text-xs font-semibold text-ink-3">Where I used it</h4>
            {usage.projects.length + usage.experience.length + usage.certifications.length === 0 ? (
              <p className="mt-1.5 text-sm text-ink-2">Part of my toolkit. Not yet linked to a project listed here.</p>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {usage.projects.map((p) => (
                  <li key={p.id}>
                    <button type="button" onClick={() => openApp('project', { projectId: p.id })} className="flex w-full items-center gap-2.5 rounded-[8px] p-1.5 text-left hover:bg-fill-2">
                      <ProjectIcon project={p} size={26} />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{p.name}</span>
                        <span className="block truncate text-xs text-ink-3">Project</span>
                      </span>
                    </button>
                  </li>
                ))}
                {usage.experience.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openApp('experience', { focus: e.id })} className="flex w-full items-center gap-2.5 rounded-[8px] p-1.5 text-left hover:bg-fill-2">
                      <span className="grid size-[26px] place-items-center rounded-[6px] bg-fill-2">
                        <BriefcaseBusiness size={14} aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{e.organization}</span>
                        <span className="block truncate text-xs text-ink-3">{e.role}</span>
                      </span>
                    </button>
                  </li>
                ))}
                {usage.certifications.map((c) => (
                  <li key={c.id}>
                    <button type="button" onClick={() => openApp('achievements', { focus: c.id })} className="flex w-full items-center gap-2.5 rounded-[8px] p-1.5 text-left hover:bg-fill-2">
                      <span className="grid size-[26px] place-items-center rounded-[6px] bg-fill-2">
                        <Award size={14} aria-hidden />
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">{c.title}</span>
                        <span className="block truncate text-xs text-ink-3">Certification</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </aside>
        )}
      </div>
    </div>
  )
}
