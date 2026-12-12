import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { ExitAppContext, OpenAppContext, useWindowActions, useWindows, WindowProvider } from '../../os/windows'
import { UIProvider, useUI } from '../../os/ui'
import { useSettings } from '../../os/settings'
import { appFromQuery } from '../../os/apps'
import { navigate } from '../../hooks/useSystem'
import { useMediaQuery } from '../../hooks/useMediaQuery'
import type { SearchEntry } from '../../lib/search'
import { MenuBar } from './MenuBar'
import { Dock } from './Dock'
import { DesktopIcons, desktopItems, type DesktopItem } from './DesktopIcon'
import { WindowManager } from './WindowManager'
import { Spotlight } from './Spotlight'
import { Widgets } from './Widgets'
import { BootScreen } from './BootScreen'

export default function Desktop() {
  const initial = appFromQuery(window.location.search)
  return (
    <WindowProvider initial={initial}>
      <UIProvider>
        <DesktopInner />
      </UIProvider>
    </WindowProvider>
  )
}

function DesktopInner() {
  const { settings, reducedMotion } = useSettings()
  const { wins, focused } = useWindows()
  const win = useWindowActions()
  const ui = useUI()
  const [selected, setSelected] = useState<string | null>(null)
  const [booting, setBooting] = useState(
    () => settings.bootScreen && !reducedMotion && !sessionStorage.getItem('aos.booted') && !window.location.search.includes('open='),
  )
  const roomy = useMediaQuery('(min-width: 1180px) and (min-height: 760px)')

  const openItem = useCallback(
    (item: Pick<DesktopItem, 'target'>) => ('route' in item.target ? navigate(item.target.route) : win.open(item.target.app, item.target.payload)),
    [win],
  )
  const endBoot = useCallback(() => {
    sessionStorage.setItem('aos.booted', '1')
    setBooting(false)
  }, [])

  // Remove the deep-link query once it has been applied.
  useEffect(() => {
    if (window.location.search) window.history.replaceState(null, '', window.location.pathname)
  }, [])

  useEffect(() => {
    let raf = 0
    const onResize = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(win.clampAll)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [win])

  // Global shortcuts. Option/Alt combos avoid the browser's own Cmd/Ctrl+W, M and Enter.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        ui.setSpotlight((v) => !v)
        return
      }
      if (!e.altKey || e.metaKey || e.ctrlKey) return
      const f = wins.find((w) => w.id === focused && !w.minimized)?.id
      // Physical key first (Option turns letters into symbols on a Mac), the typed key as a fallback.
      const is = (code: string, key: string) => e.code === code || e.key.toLowerCase() === key
      if (is('KeyW', 'w') && f) (e.preventDefault(), win.close(f))
      else if (is('KeyM', 'm') && f) (e.preventDefault(), win.minimize(f))
      else if ((is('Enter', 'enter') || e.code === 'NumpadEnter') && f) (e.preventDefault(), win.toggleMaximize(f))
      else if (is('Slash', '/')) (e.preventDefault(), win.open('shortcuts'))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [focused, wins, ui, win])

  const selectedItem = desktopItems.find((d) => d.id === selected)
  const onSpotlightSelect = (e: SearchEntry) => ('route' in e.target ? navigate(e.target.route) : win.open(e.target.app, e.target.payload))

  return (
    <OpenAppContext.Provider value={win.open}>
      <ExitAppContext.Provider value={win.close}>
      <div
        className="fixed inset-0 overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(/wallpapers/${settings.wallpaper}.svg)` }}
        onPointerDown={(e) => e.target === e.currentTarget && setSelected(null)}
      >
        <MenuBar openSelected={selectedItem ? () => openItem(selectedItem) : null} />
        <main aria-label="Desktop" className="contents">
          {settings.showWidgets && <Widgets compact={!roomy} />}
          <DesktopIcons selected={selected} onSelect={setSelected} onOpen={openItem} iconSize={settings.iconSize} />
          <WindowManager />
        </main>
        <Dock />
        <Spotlight open={ui.spotlight} onClose={() => ui.setSpotlight(false)} onSelect={onSpotlightSelect} />
        <Toasts />
        <p className="sr-only" aria-live="polite">
          {wins.length ? `${wins.length} window${wins.length > 1 ? 's' : ''} open` : ''}
        </p>
      </div>
      <AnimatePresence>{booting && <BootScreen onDone={endBoot} />}</AnimatePresence>
      </ExitAppContext.Provider>
    </OpenAppContext.Provider>
  )
}

function Toasts() {
  const { toasts, dismiss } = useUI()
  return (
    <div className="pointer-events-none fixed top-9 right-3 z-[100001] flex w-[340px] flex-col gap-2" aria-live="polite">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
            className="material-popover pointer-events-auto flex items-start gap-3 rounded-[14px] p-3"
          >
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{t.title}</p>
              {t.body && <p className="truncate text-xs text-ink-2">{t.body}</p>}
            </div>
            <button type="button" aria-label="Dismiss notification" onClick={() => dismiss(t.id)} className="grid size-5 place-items-center rounded-[5px] text-ink-3 hover:bg-fill-2">
              <X size={12} aria-hidden />
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
