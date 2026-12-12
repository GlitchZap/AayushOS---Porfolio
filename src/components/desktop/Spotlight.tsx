import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Award, BriefcaseBusiness, CornerDownLeft, IdCard, Search, Trophy } from 'lucide-react'
import { search, searchIndex, suggestions, type SearchEntry } from '../../lib/search'
import { getProject } from '../../data/projects'
import { techById } from '../../data/skills'
import { AppIcon, ProjectIcon, TechIcon } from '../ui/Icons'
import type { AppId } from '../../os/apps'

function ResultIcon({ e }: { e: SearchEntry }) {
  if (e.kind === 'Applications') {
    return 'route' in e.target ? <AppIcon app="recruiter" size={26} /> : <AppIcon app={e.target.app as AppId} size={26} />
  }
  if (e.kind === 'Projects') {
    const p = getProject(e.id.split(':')[1])
    return p ? <ProjectIcon project={p} size={26} /> : null
  }
  const box = 'grid size-[26px] place-items-center rounded-[6px] bg-fill-2'
  if (e.kind === 'Skills') {
    const t = techById[e.id.split(':')[1]]
    return <span className={box}>{t && <TechIcon icon={t.icon} size={15} />}</span>
  }
  const I = e.kind === 'Experience' ? BriefcaseBusiness : e.kind === 'Achievements' ? Trophy : e.kind === 'Certifications' ? Award : IdCard
  return (
    <span className={box}>
      <I size={15} aria-hidden />
    </span>
  )
}

export function Spotlight({ open, onClose, onSelect }: { open: boolean; onClose: () => void; onSelect: (e: SearchEntry) => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const listId = useId()

  const defaults = useMemo(() => searchIndex.filter((e) => ['project:parentbud', 'experience:infosys', 'experience:apple-program', 'app:resume', 'route:recruiter'].includes(e.id)), [])
  const results = q.trim() ? search(q) : defaults

  useEffect(() => {
    if (open) {
      setQ('')
      setActive(0)
      requestAnimationFrame(() => inputRef.current?.focus())
    }
  }, [open])
  useEffect(() => {
    setActive(0)
  }, [q])
  useEffect(() => {
    listRef.current?.querySelector(`[data-index="${active}"]`)?.scrollIntoView({ block: 'nearest' })
  }, [active])

  const choose = (e: SearchEntry | undefined) => {
    if (!e) return
    onClose()
    onSelect(e)
  }

  let lastKind = ''
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[100001] flex items-start justify-center bg-black/25 px-4 pt-[16vh]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          onPointerDown={(e) => e.target === e.currentTarget && onClose()}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Spotlight search"
            className="material-popover w-full max-w-[640px] overflow-hidden rounded-[16px]"
            initial={{ scale: 0.97, y: -6 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.98, y: -4 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.22 }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              else if (e.key === 'ArrowDown') (e.preventDefault(), setActive((a) => Math.min(a + 1, results.length - 1)))
              else if (e.key === 'ArrowUp') (e.preventDefault(), setActive((a) => Math.max(a - 1, 0)))
              else if (e.key === 'Enter') (e.preventDefault(), choose(results[active]))
              else if (e.key === 'Tab') e.preventDefault()
            }}
          >
            <div className="flex items-center gap-3 px-4">
              <Search size={20} className="shrink-0 text-ink-2" aria-hidden />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search projects, experience, skills"
                aria-label="Search the portfolio"
                role="combobox"
                aria-expanded="true"
                aria-controls={listId}
                aria-activedescendant={results[active] ? `${listId}-${active}` : undefined}
                className="h-14 w-full bg-transparent text-xl outline-none placeholder:text-ink-3"
                spellCheck={false}
                autoComplete="off"
              />
            </div>
            <div className="border-t border-line">
              {!q.trim() && (
                <div className="flex flex-wrap items-center gap-1.5 px-4 pt-3">
                  <span className="mr-1 text-xs text-ink-3">Try</span>
                  {suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => setQ(s)} className="rounded-[6px] bg-fill-2 px-2 py-1 text-xs font-medium hover:bg-line-strong">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {results.length === 0 ? (
                <p className="px-4 py-6 text-sm text-ink-2">No results for “{q.trim()}”. Try a project, a company, or a technology.</p>
              ) : (
                <ul ref={listRef} id={listId} role="listbox" aria-label="Results" className="scroll-area max-h-[min(380px,50vh)] p-2">
                  {results.map((e, i) => {
                    const header = (q.trim() ? e.kind : 'Suggested') !== lastKind
                    lastKind = q.trim() ? e.kind : 'Suggested'
                    return (
                      <li key={e.id} role="presentation">
                        {header && <p className="px-2 pt-2 pb-1 text-xs font-semibold text-ink-3">{lastKind}</p>}
                        <div
                          id={`${listId}-${i}`}
                          role="option"
                          aria-selected={i === active}
                          data-index={i}
                          onPointerMove={() => setActive(i)}
                          onClick={() => choose(e)}
                          className={`flex h-11 items-center gap-3 rounded-[8px] px-2 ${i === active ? 'bg-accent-fill text-white' : ''}`}
                        >
                          <ResultIcon e={e} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{e.title}</span>
                            <span className={`block truncate text-xs ${i === active ? 'text-white/80' : 'text-ink-2'}`}>{e.subtitle}</span>
                          </span>
                          {i === active && <CornerDownLeft size={14} className="shrink-0 opacity-80" aria-hidden />}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
              <p className="border-t border-line px-4 py-2 text-xs text-ink-3">Arrow keys to move, Enter to open, Esc to close</p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
