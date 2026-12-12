import { Suspense, useCallback, useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { ChevronLeft, FileText, House, IdCard, LayoutGrid, Mail, type LucideIcon } from 'lucide-react'
import { appFromQuery, appTitle, dockOrder, type AppId, type Payload } from '../../os/apps'
import { appComponents } from '../../os/registry'
import { ExitAppContext, OpenAppContext } from '../../os/windows'
import { useSettings } from '../../os/settings'
import { navigate } from '../../hooks/useSystem'
import { personal } from '../../data/personal'
import { flagship } from '../../data/projects'
import { AppIcon, ProjectIcon } from '../ui/Icons'
import { buttonClass, Tag } from '../ui/Button'
import { ErrorBoundary } from '../ui/ErrorBoundary'

type Entry = { id: AppId; payload?: Payload }
type Screen = Entry & { nonce: number }

let seq = 0
const depth = (): number => window.history.state?.depth ?? 0

/**
 * Phones get full-screen apps instead of windows. Each opened app is a history
 * entry, so the system back gesture returns to the previous screen.
 */
export default function MobileShell() {
  const { settings } = useSettings()
  const [screen, setScreen] = useState<Screen | null>(() => {
    const e = (window.history.state?.aos as Entry | undefined) ?? appFromQuery(window.location.search)
    return e ? { ...e, nonce: ++seq } : null
  })

  useEffect(() => {
    const q = appFromQuery(window.location.search)
    if (q) {
      // Keep home underneath a deep-linked app so Back lands there.
      window.history.replaceState(null, '', window.location.pathname)
      window.history.pushState({ aos: q, depth: 1 }, '')
    } else if (window.location.search) window.history.replaceState(window.history.state, '', window.location.pathname)
    const onPop = (e: PopStateEvent) => {
      const a = e.state?.aos as Entry | undefined
      setScreen(a ? { ...a, nonce: ++seq } : null)
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [])

  const open = useCallback((id: AppId, payload?: Payload) => {
    window.history.pushState({ aos: { id, payload }, depth: depth() + 1 }, '')
    setScreen({ id, payload, nonce: ++seq })
  }, [])
  const goHome = useCallback(() => {
    const d = depth()
    if (d > 0) window.history.go(-d)
    else setScreen(null)
  }, [])

  return (
    <OpenAppContext.Provider value={open}>
      <ExitAppContext.Provider value={goHome}>
        <div className="fixed inset-0 flex flex-col bg-cover bg-center" style={{ backgroundImage: `url(/wallpapers/${settings.wallpaper}.svg)` }}>
          {screen ? <AppScreen screen={screen} /> : <Home open={open} />}
          <TabBar current={screen?.id ?? null} open={open} goHome={goHome} solid={!!screen} />
        </div>
      </ExitAppContext.Provider>
    </OpenAppContext.Provider>
  )
}

function Home({ open }: { open: (id: AppId, payload?: Payload) => void }) {
  return (
    <main className="scroll-area min-h-0 flex-1 space-y-4 px-4 pt-[max(env(safe-area-inset-top),16px)] pb-2">
      <section aria-labelledby="m-name" className="material-window rounded-[26px] p-4 shadow-[var(--rim)]">
        <div className="flex items-center gap-3">
          <img src={personal.photo.small} width={56} height={56} alt="" className="size-14 shrink-0 rounded-full object-cover" />
          <div className="min-w-0">
            <h1 id="m-name" className="display text-2xl">
              {personal.name}
            </h1>
            <p className="text-sm text-ink-2">
              {personal.education.short}, CGPA {personal.education.cgpa}
            </p>
          </div>
        </div>
        <p className="mt-3 text-base text-ink-2">{personal.headline}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <a
            href="/recruiter"
            onClick={(e) => {
              e.preventDefault()
              navigate('/recruiter')
            }}
            className={buttonClass('primary', 'lg')}
          >
            Recruiter View
          </a>
          <button type="button" onClick={() => open('about')} className={buttonClass('secondary', 'lg')}>
            About me
          </button>
        </div>
      </section>

      <section aria-labelledby="m-flagship" className="material-window rounded-[26px] p-4 shadow-[var(--rim)]">
        <div className="flex items-start gap-3">
          <ProjectIcon project={flagship} size={48} />
          <div className="min-w-0">
            <h2 id="m-flagship" className="heading text-lg">
              {flagship.name}
            </h2>
            {flagship.status && <Tag tone="accent">{flagship.status}</Tag>}
          </div>
        </div>
        <p className="mt-2.5 text-sm text-ink-2">{flagship.summary}</p>
        <button type="button" onClick={() => open('project', { projectId: flagship.id })} className={buttonClass('secondary', 'md', 'mt-3')}>
          Read the case study
        </button>
      </section>

      <nav aria-label="Apps" className="pt-1">
        <ul className="grid grid-cols-4 gap-y-5">
          {dockOrder.map((id) => (
            <li key={id}>
              <button type="button" onClick={() => open(id)} className="group flex w-full flex-col items-center gap-1.5 py-0.5">
                <span className="block size-[60px] transition-transform duration-100 group-active:scale-90">
                  <AppIcon app={id} size={60} />
                </span>
                <span className="max-w-full truncate px-0.5 text-xs font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.55)]">{appTitle(id)}</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <p className="px-2 pt-1 text-center text-xs text-white/85 [text-shadow:0_1px_3px_rgb(0_0_0/0.55)]">On a laptop or desktop, these open as windows you can move and resize.</p>
    </main>
  )
}

function AppScreen({ screen }: { screen: Screen }) {
  const App = appComponents[screen.id]
  const title = appTitle(screen.id, screen.payload)
  return (
    <section aria-label={title} className="flex min-h-0 flex-1 flex-col bg-surface-solid">
      <header className="relative flex shrink-0 items-center px-3 pt-[max(env(safe-area-inset-top),6px)] pb-1.5">
        <button
          type="button"
          onClick={() => window.history.back()}
          aria-label={depth() > 1 ? 'Back' : 'Home'}
          className="glass z-10 grid size-11 place-items-center rounded-full text-ink transition-transform active:scale-90"
        >
          <ChevronLeft size={22} strokeWidth={2.2} aria-hidden />
        </button>
        <h1 className="absolute inset-x-20 bottom-1.5 flex h-11 items-center justify-center truncate text-[1.0625rem] font-semibold">{title}</h1>
      </header>
      <div className="@container relative min-h-0 flex-1">
        <ErrorBoundary label={title}>
          <Suspense fallback={<div className="grid h-full place-items-center text-sm text-ink-3">Opening {title}</div>}>
            <App key={screen.id} payload={screen.payload ?? {}} nonce={screen.nonce} />
          </Suspense>
        </ErrorBoundary>
      </div>
    </section>
  )
}

const tabs: { label: string; icon: LucideIcon; app?: AppId }[] = [
  { label: 'Home', icon: House },
  { label: 'Projects', icon: LayoutGrid, app: 'projects' },
  { label: 'Resume', icon: FileText, app: 'resume' },
  { label: 'Contact', icon: Mail, app: 'contact' },
  { label: 'Recruiter', icon: IdCard },
]

/** A floating Liquid Glass tab bar. Over an open app it sits on the app's own background. */
function TabBar({ current, open, goHome, solid }: { current: AppId | null; open: (id: AppId) => void; goHome: () => void; solid: boolean }) {
  return (
    <div className={`shrink-0 px-4 pt-2 pb-[max(env(safe-area-inset-bottom),12px)] ${solid ? 'bg-surface-solid' : ''}`}>
      <nav aria-label="Main" className="glass grid h-[62px] grid-cols-5 gap-0.5 rounded-[31px] p-1">
        {tabs.map(({ label, icon: Icon, app }) => {
          const active = app ? current === app : label === 'Home' && current === null
          return (
            <button
              key={label}
              type="button"
              aria-current={active ? 'page' : undefined}
              onClick={() => (active ? undefined : app ? open(app) : label === 'Home' ? goHome() : navigate('/recruiter'))}
              className={`relative flex flex-col items-center justify-center gap-0.5 rounded-[26px] text-2xs font-semibold transition-transform active:scale-95 ${active ? 'text-accent' : 'text-ink'}`}
            >
              {active && (
                <motion.span
                  layoutId="tab-active"
                  transition={{ type: 'spring', bounce: 0.15, duration: 0.4 }}
                  className="absolute inset-0 rounded-[26px] bg-fill-2 shadow-[inset_0_1px_0_rgb(255_255_255/0.18)]"
                  aria-hidden
                />
              )}
              <Icon size={22} strokeWidth={1.9} className="relative" aria-hidden />
              <span className="relative">{label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
