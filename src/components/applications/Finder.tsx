import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'
import { AppWindow, FileText, Folder, IdCard, LayoutGrid, Rows3, Search, Star } from 'lucide-react'
import type { AppProps } from '../../os/registry'
import { apps, dockOrder, type AppId, type FinderLocation } from '../../os/apps'
import { useOpenApp } from '../../os/windows'
import { useUI } from '../../os/ui'
import { categoryNames, projects } from '../../data/projects'
import { techName } from '../../data/skills'
import type { Project } from '../../data/types'
import { navigate } from '../../hooks/useSystem'
import { AppIcon, ProjectIcon } from '../ui/Icons'
import { Button, Tag } from '../ui/Button'
import { TechList } from './shared'

const favorites: { id: FinderLocation; label: string }[] = [
  { id: 'all', label: 'All Projects' },
  { id: 'featured', label: 'Featured Projects' },
  { id: 'ios', label: categoryNames.ios },
  { id: 'web', label: categoryNames.web },
  { id: 'ai', label: categoryNames.ai },
  { id: 'iot', label: categoryNames.iot },
]

function inLocation(p: Project, loc: FinderLocation) {
  if (loc === 'all') return true
  if (loc === 'featured') return p.featured
  return p.categories.includes(loc as Project['categories'][number])
}

export default function Finder({ payload, nonce }: AppProps) {
  const openApp = useOpenApp()
  const ui = useUI()
  const [loc, setLoc] = useState<FinderLocation>(payload.location ?? 'all')
  const [view, setLocalView] = useState<'grid' | 'list'>(ui.finderView)
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<string | null>(null)

  // The desktop View menu shares this setting; on mobile the local state is all there is.
  useEffect(() => {
    setLocalView(ui.finderView)
  }, [ui.finderView])
  const setView = (v: 'grid' | 'list') => (setLocalView(v), ui.setFinderView(v))

  useEffect(() => {
    if (payload.location) setLoc(payload.location)
  }, [payload.location, nonce])

  const q = query.trim().toLowerCase()
  const items = useMemo(
    () =>
      projects.filter((p) =>
        q ? [p.name, p.summary, p.categoryLabel, ...p.tech.map(techName)].join(' ').toLowerCase().includes(q) : inLocation(p, loc),
      ),
    [q, loc],
  )
  const sel = projects.find((p) => p.id === selected) ?? null
  const openProject = (p: Project) => openApp('project', { projectId: p.id })
  const title = q ? `Searching “${query.trim()}”` : loc === 'applications' ? 'Applications' : favorites.find((f) => f.id === loc)!.label
  const showApps = loc === 'applications' && !q

  const onItemKey = (e: KeyboardEvent, p: Project) => {
    if (e.key === 'Enter') openProject(p)
  }

  const SideButton = ({ id, label, icon }: { id: FinderLocation; label: string; icon: typeof Folder }) => {
    const I = icon
    const active = loc === id && !q
    return (
      <button
        type="button"
        aria-current={active ? 'page' : undefined}
        onClick={() => (setLoc(id), setQuery(''), setSelected(null))}
        className={`flex h-7 w-full items-center gap-2 rounded-[6px] px-2 text-left text-sm ${active ? 'bg-fill-2 font-medium' : 'hover:bg-fill'}`}
      >
        <I size={15} className={active ? 'text-accent' : 'text-accent/80'} aria-hidden />
        <span className="truncate">{label}</span>
      </button>
    )
  }

  return (
    <div className="flex h-full">
      <nav aria-label="Finder sidebar" className="hidden w-[188px] shrink-0 flex-col gap-4 overflow-y-auto border-r border-line bg-fill/60 p-2.5 @2xl:flex">
        <div>
          <p className="px-2 pb-1 text-xs font-semibold text-ink-3">Favorites</p>
          {favorites.map((f) => (
            <SideButton key={f.id} id={f.id} label={f.label} icon={f.id === 'featured' ? Star : Folder} />
          ))}
        </div>
        <div>
          <p className="px-2 pb-1 text-xs font-semibold text-ink-3">Quick access</p>
          <SideButton id="applications" label="Applications" icon={AppWindow} />
          <button type="button" onClick={() => openApp('resume')} className="flex h-7 w-full items-center gap-2 rounded-[6px] px-2 text-left text-sm hover:bg-fill">
            <FileText size={15} className="text-accent/80" aria-hidden /> Resume
          </button>
          <a
            href="/recruiter"
            onClick={(e) => (e.preventDefault(), navigate('/recruiter'))}
            className="flex h-7 w-full items-center gap-2 rounded-[6px] px-2 text-left text-sm hover:bg-fill"
          >
            <IdCard size={15} className="text-accent/80" aria-hidden /> Recruiter View
          </a>
        </div>
      </nav>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-line px-3">
          <h3 className="min-w-0 flex-1 truncate text-sm font-semibold">{title}</h3>
          <div role="radiogroup" aria-label="View" className="flex rounded-control bg-fill p-0.5">
            {(['grid', 'list'] as const).map((v) => (
              <button
                key={v}
                type="button"
                role="radio"
                aria-checked={view === v}
                aria-label={v === 'grid' ? 'Grid view' : 'List view'}
                onClick={() => setView(v)}
                className={`grid h-6 w-8 place-items-center rounded-[5px] ${view === v ? 'bg-raised text-ink shadow-[0_0.5px_2px_rgb(0_0_0/0.2)] light:bg-white' : 'text-ink-2'}`}
              >
                {v === 'grid' ? <LayoutGrid size={14} aria-hidden /> : <Rows3 size={14} aria-hidden />}
              </button>
            ))}
          </div>
          <label className="flex h-7 w-40 items-center gap-1.5 rounded-control bg-fill px-2 focus-within:outline-2 focus-within:outline-accent @xl:w-52">
            <Search size={13} className="shrink-0 text-ink-3" aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects"
              aria-label="Search projects"
              className="w-full min-w-0 bg-transparent text-sm outline-none placeholder:text-ink-3"
            />
          </label>
        </div>

        {/* Narrow windows and phones: locations become a scrolling row. */}
        <div className="no-scrollbar flex shrink-0 gap-1.5 overflow-x-auto border-b border-line px-3 py-2 @2xl:hidden">
          {[...favorites, { id: 'applications' as const, label: 'Applications' }].map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={loc === f.id && !q}
              onClick={() => (setLoc(f.id), setQuery(''), setSelected(null))}
              className={`shrink-0 rounded-[6px] px-2.5 py-1 text-xs font-medium ${loc === f.id && !q ? 'bg-accent-fill text-white' : 'bg-fill-2 text-ink-2'}`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex min-h-0 flex-1">
          <div className="scroll-area min-w-0 flex-1 p-4" onClick={(e) => e.target === e.currentTarget && setSelected(null)}>
            {showApps ? (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(96px,1fr))] gap-3">
                {dockOrder.map((id: AppId) => (
                  <li key={id}>
                    <button type="button" onDoubleClick={() => openApp(id)} onKeyDown={(e) => e.key === 'Enter' && openApp(id)} onPointerUp={(e) => e.pointerType === 'touch' && openApp(id)} className="flex w-full flex-col items-center gap-1.5 rounded-panel p-2 hover:bg-fill focus-visible:bg-fill-2">
                      <AppIcon app={id} size={52} />
                      <span className="text-center text-xs">{apps[id].title}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : items.length === 0 ? (
              <p className="pt-10 text-center text-sm text-ink-2">No projects match “{query.trim()}”. Try a technology like Swift or React.</p>
            ) : view === 'grid' ? (
              <>
                {(loc === 'all' || loc === 'featured') && !q && <FlagshipBanner onOpen={openProject} />}
                <ul className="grid grid-cols-[repeat(auto-fill,minmax(132px,1fr))] gap-2" aria-label="Projects">
                  {items.map((p) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        aria-pressed={selected === p.id}
                        onClick={() => setSelected(p.id)}
                        onDoubleClick={() => openProject(p)}
                        onPointerUp={(e) => e.pointerType === 'touch' && openProject(p)}
                        onKeyDown={(e) => onItemKey(e, p)}
                        className={`flex w-full flex-col items-center gap-2 rounded-panel p-3 text-center ${selected === p.id ? 'bg-accent-soft' : 'hover:bg-fill'}`}
                      >
                        <ProjectIcon project={p} size={60} />
                        <span className="w-full">
                          <span className="block truncate text-sm font-medium">{p.name}</span>
                          <span className="block truncate text-xs text-ink-3">{p.categoryLabel}</span>
                        </span>
                        {p.flagship && <Tag tone="amber">Flagship</Tag>}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <table className="w-full table-fixed border-separate border-spacing-0 text-sm">
                <thead>
                  <tr className="text-left text-xs text-ink-3">
                    <th className="w-[38%] border-b border-line px-2 pb-1.5 font-medium">Name</th>
                    <th className="hidden border-b border-line px-2 pb-1.5 font-medium @xl:table-cell">Category</th>
                    <th className="hidden w-[22%] border-b border-line px-2 pb-1.5 font-medium @3xl:table-cell">Status</th>
                    <th className="hidden border-b border-line px-2 pb-1.5 font-medium @4xl:table-cell">Technologies</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((p) => (
                    <tr
                      key={p.id}
                      tabIndex={0}
                      aria-selected={selected === p.id}
                      onClick={() => setSelected(p.id)}
                      onDoubleClick={() => openProject(p)}
                      onKeyDown={(e) => onItemKey(e, p)}
                      className={`${selected === p.id ? 'bg-accent-fill text-white' : 'odd:bg-fill'} outline-none focus-visible:ring-2 focus-visible:ring-accent`}
                    >
                      <td className="rounded-l-[6px] px-2 py-1.5">
                        <span className="flex items-center gap-2">
                          <ProjectIcon project={p} size={20} />
                          <span className="truncate font-medium">{p.name}</span>
                        </span>
                      </td>
                      <td className="hidden truncate px-2 py-1.5 @xl:table-cell">{p.categoryLabel}</td>
                      <td className="hidden truncate px-2 py-1.5 @3xl:table-cell">{p.status ?? ''}</td>
                      <td className="hidden truncate rounded-r-[6px] px-2 py-1.5 @4xl:table-cell">{p.tech.map(techName).join(', ')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {sel && !showApps && (
            <aside aria-label={`${sel.name} preview`} className="hidden w-64 shrink-0 flex-col gap-3 overflow-y-auto border-l border-line p-4 @4xl:flex">
              <ProjectIcon project={sel} size={72} />
              <div>
                <h4 className="heading text-lg">{sel.name}</h4>
                <p className="text-xs text-ink-2">{sel.categoryLabel}</p>
              </div>
              {sel.status && <Tag tone="accent">{sel.status}</Tag>}
              <p className="text-sm leading-relaxed text-ink-2">{sel.summary}</p>
              {sel.tech.length > 0 && <TechList ids={sel.tech} size="sm" />}
              <Button variant="primary" onClick={() => openProject(sel)}>
                Open case study
              </Button>
            </aside>
          )}
        </div>

        <p className="shrink-0 border-t border-line px-3 py-1 text-center text-xs text-ink-3" aria-live="polite">
          {showApps ? `${dockOrder.length} apps` : `${items.length} item${items.length === 1 ? '' : 's'}`}
          {sel && !showApps ? `, “${sel.name}” selected. Double-click or press Enter to open.` : ''}
        </p>
      </div>
    </div>
  )
}

function FlagshipBanner({ onOpen }: { onOpen: (p: Project) => void }) {
  const p = projects.find((x) => x.flagship)!
  return (
    <div className="mb-4 flex flex-col gap-3 rounded-panel border border-amber/30 bg-amber-soft p-4 @2xl:flex-row @2xl:items-center">
      <ProjectIcon project={p} size={52} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">
          {p.name} <span className="font-normal text-ink-2">is the flagship project, {p.status?.toLowerCase()}.</span>
        </p>
        <p className="mt-0.5 text-sm text-ink-2">{p.summary}</p>
      </div>
      <Button variant="primary" onClick={() => onOpen(p)}>
        Read the case study
      </Button>
    </div>
  )
}
