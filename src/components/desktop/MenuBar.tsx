import { useEffect, useRef, useState, type ReactNode, type KeyboardEvent as RKeyboardEvent } from 'react'
import { BatteryCharging, BatteryFull, BatteryLow, BatteryMedium, Check, IdCard, Search, ToggleRight, Wifi, WifiOff } from 'lucide-react'
import { AKLogo } from '../ui/AKLogo'
import { useWindowActions, useWindows } from '../../os/windows'
import { useSettings } from '../../os/settings'
import { copyText, useUI } from '../../os/ui'
import { keyLabel, navigate, useBattery, useClock, useOnline } from '../../hooks/useSystem'
import { projects } from '../../data/projects'
import { experience } from '../../data/experience'
import { personal } from '../../data/personal'
import { windowTitle } from './ApplicationWindow'
import { ControlCenter } from './ControlCenter'

type Item = { label: string; action?: () => void; shortcut?: string; disabled?: boolean; checked?: boolean } | 'sep'
interface Menu {
  id: string
  label: ReactNode
  aria: string
  items: Item[]
  className?: string
  bold?: boolean
}

export function MenuBar({ openSelected }: { openSelected: (() => void) | null }) {
  const { wins, focused } = useWindows()
  const win = useWindowActions()
  const { settings, update } = useSettings()
  const ui = useUI()
  const [open, setOpen] = useState<string | null>(null)
  const barRef = useRef<HTMLDivElement>(null)

  const focusedWin = wins.find((w) => w.id === focused) ?? null
  const appName = focusedWin ? windowTitle(focusedWin) : 'Finder'
  const email = personal.contact.email

  const copyEmail = async () => ui.notify((await copyText(email)) ? 'Email address copied' : 'Could not copy', email)
  const copyLink = async () => ui.notify((await copyText(window.location.origin)) ? 'Link copied' : 'Could not copy', window.location.origin)
  const openUrl = (url: string) => window.open(url, '_blank', 'noopener,noreferrer')
  const restoreAll = () => wins.filter((w) => w.minimized).forEach((w) => win.open(w.id))

  const menus: Menu[] = [
    {
      id: 'ak',
      aria: 'Aayush OS menu',
      label: <AKLogo size={15} />,
      items: [
        { label: 'About This Mac', action: () => win.open('aboutmac') },
        'sep',
        { label: 'Control Center', action: () => ui.setControlCenter(true) },
        { label: 'Keyboard Shortcuts', action: () => win.open('shortcuts'), shortcut: keyLabel('alt', '/') },
        'sep',
        { label: 'Recruiter View', action: () => navigate('/recruiter') },
        {
          label: 'Restart',
          action: () => {
            sessionStorage.removeItem('aos.booted')
            location.reload()
          },
        },
      ],
    },
    {
      id: 'app',
      aria: `${appName} menu`,
      label: appName,
      bold: true,
      items: [
        { label: 'About This Mac', action: () => win.open('aboutmac') },
        'sep',
        { label: 'My Portfolio', action: () => win.open('about') },
        { label: 'Projects', action: () => win.open('finder', { location: 'all' }) },
        { label: 'Experience', action: () => win.open('experience') },
        { label: 'Recruiter View', action: () => navigate('/recruiter') },
        'sep',
        { label: `Quit ${focusedWin ? appName : 'App'}`, action: () => focusedWin && win.close(focusedWin.id), disabled: !focusedWin, shortcut: keyLabel('alt', 'W') },
      ],
    },
    {
      id: 'about',
      aria: 'About menu',
      label: 'About',
      className: 'hidden min-[900px]:block',
      items: [
        { label: 'About Me', action: () => win.open('about') },
        { label: 'Tech Stack', action: () => win.open('tech') },
        { label: 'Achievements', action: () => win.open('achievements') },
        { label: 'Resume', action: () => win.open('resume') },
      ],
    },
    {
      id: 'projects',
      aria: 'Projects menu',
      label: 'Projects',
      className: 'hidden min-[900px]:block',
      items: [
        ...projects.map<Item>((p) => ({ label: p.flagship ? `${p.name} (flagship)` : p.name, action: () => win.open('project', { projectId: p.id }) })),
        'sep',
        { label: 'Projects Showcase', action: () => win.open('projects') },
        { label: 'Show All in Finder', action: () => win.open('finder', { location: 'all' }) },
      ],
    },
    {
      id: 'experience',
      aria: 'Experience menu',
      label: 'Experience',
      className: 'hidden min-[900px]:block',
      items: [
        ...experience.map<Item>((e) => ({ label: `${e.role}, ${e.organization}`, action: () => win.open('experience', { focus: e.id }) })),
        'sep',
        { label: 'Open Experience', action: () => win.open('experience') },
      ],
    },
    {
      id: 'contact',
      aria: 'Contact menu',
      label: 'Contact',
      className: 'hidden min-[900px]:block',
      items: [
        { label: 'Send a Message', action: () => win.open('contact') },
        { label: 'Copy Email Address', action: copyEmail, disabled: !email },
        { label: 'LinkedIn', action: () => openUrl(personal.contact.linkedin), disabled: !personal.contact.linkedin },
        { label: 'GitHub', action: () => openUrl(personal.contact.github), disabled: !personal.contact.github },
        'sep',
        { label: 'Resume', action: () => win.open('resume') },
      ],
    },
    {
      id: 'file',
      aria: 'File menu',
      label: 'File',
      className: 'hidden min-[1180px]:block',
      items: [
        { label: 'Open', action: openSelected ?? undefined, disabled: !openSelected },
        { label: 'New Finder Window', action: () => win.open('finder') },
        'sep',
        { label: 'Close Window', action: () => focusedWin && win.close(focusedWin.id), disabled: !focusedWin, shortcut: keyLabel('alt', 'W') },
      ],
    },
    {
      id: 'edit',
      aria: 'Edit menu',
      label: 'Edit',
      className: 'hidden min-[1180px]:block',
      items: [
        { label: 'Search', action: () => ui.setSpotlight(true), shortcut: keyLabel('cmd', 'K') },
        'sep',
        { label: 'Copy Email Address', action: copyEmail, disabled: !email },
        { label: 'Copy Portfolio Link', action: copyLink },
      ],
    },
    {
      id: 'view',
      aria: 'View menu',
      label: 'View',
      className: 'hidden min-[1180px]:block',
      items: [
        { label: 'Grid View', checked: ui.finderView === 'grid', action: () => (ui.setFinderView('grid'), win.open('finder')) },
        { label: 'List View', checked: ui.finderView === 'list', action: () => (ui.setFinderView('list'), win.open('finder')) },
        'sep',
        { label: 'Show Desktop', action: win.minimizeAll, disabled: !wins.some((w) => !w.minimized) },
        { label: 'Show Widgets', checked: settings.showWidgets, action: () => update({ showWidgets: !settings.showWidgets }) },
      ],
    },
    {
      id: 'window',
      aria: 'Window menu',
      label: 'Window',
      className: 'hidden min-[1180px]:block',
      items: [
        { label: 'Minimize', action: () => focusedWin && win.minimize(focusedWin.id), disabled: !focusedWin, shortcut: keyLabel('alt', 'M') },
        {
          label: focusedWin?.maximized ? 'Restore' : 'Maximize',
          action: () => focusedWin && win.toggleMaximize(focusedWin.id),
          disabled: !focusedWin,
          shortcut: keyLabel('alt', '↵'),
        },
        { label: 'Bring All to Front', action: restoreAll, disabled: !wins.some((w) => w.minimized) },
        ...(wins.length ? (['sep'] as Item[]) : []),
        ...wins.map<Item>((w) => ({ label: windowTitle(w), checked: w.id === focused, action: () => win.open(w.id) })),
      ],
    },
    {
      id: 'help',
      aria: 'Help menu',
      label: 'Help',
      className: 'hidden min-[1180px]:block',
      items: [
        { label: 'Search Portfolio', action: () => ui.setSpotlight(true), shortcut: keyLabel('cmd', 'K') },
        { label: 'Keyboard Shortcuts', action: () => win.open('shortcuts'), shortcut: keyLabel('alt', '/') },
        'sep',
        { label: 'Recruiter View', action: () => navigate('/recruiter') },
      ],
    },
  ]

  // Close on outside press and on Escape.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => !barRef.current?.contains(e.target as Node) && setOpen(null)
    document.addEventListener('pointerdown', onDown)
    return () => document.removeEventListener('pointerdown', onDown)
  }, [open])

  const visibleMenus = () => menus.filter((m) => document.getElementById(`menu-trigger-${m.id}`)?.offsetParent !== null)
  const focusTrigger = (id: string) => document.getElementById(`menu-trigger-${id}`)?.focus()

  const onMenuKey = (e: RKeyboardEvent, id: string) => {
    const vis = visibleMenus()
    const idx = vis.findIndex((m) => m.id === id)
    const items = [...document.querySelectorAll<HTMLButtonElement>(`#menu-${id} [role^="menuitem"]:not(:disabled)`)]
    const cur = items.indexOf(document.activeElement as HTMLButtonElement)
    if (e.key === 'Escape') {
      setOpen(null)
      focusTrigger(id)
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      items[(cur + 1) % items.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      items[(cur - 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const next = vis[(idx + (e.key === 'ArrowRight' ? 1 : -1) + vis.length) % vis.length]
      setOpen(next.id)
      requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`#menu-${next.id} [role^="menuitem"]:not(:disabled)`)?.focus())
    }
  }

  return (
    <div
      ref={barRef}
      className="material-bar fixed inset-x-0 top-0 z-[100000] flex h-7 items-center justify-between px-2 text-sm text-ink shadow-[0_0.5px_0_var(--line)] select-none"
    >
      <nav role="menubar" aria-label="Menu bar" className="flex h-full items-center">
        {menus.map((m) => (
          <div key={m.id} className={`relative h-full ${m.className ?? ''}`}>
            <button
              id={`menu-trigger-${m.id}`}
              type="button"
              role="menuitem"
              aria-haspopup="menu"
              aria-expanded={open === m.id}
              aria-label={m.aria}
              onClick={() => setOpen(open === m.id ? null : m.id)}
              onPointerEnter={() => open && open !== m.id && setOpen(m.id)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown' || e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setOpen(m.id)
                  requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(`#menu-${m.id} [role^="menuitem"]:not(:disabled)`)?.focus())
                }
              }}
              className={`flex h-[22px] items-center rounded-[5px] px-2.5 focus-visible:outline-offset-0 ${m.bold ? 'font-semibold' : ''} ${
                open === m.id ? 'bg-fill-2' : ''
              }`}
            >
              {m.label}
            </button>
            {open === m.id && (
              <div
                id={`menu-${m.id}`}
                role="menu"
                aria-label={m.aria}
                onKeyDown={(e) => onMenuKey(e, m.id)}
                className="material-popover absolute top-[26px] left-0 min-w-56 rounded-[9px] p-1.5 text-sm"
              >
                {m.items.map((it, i) =>
                  it === 'sep' ? (
                    <div key={`s${i}`} role="separator" className="mx-2 my-1 h-px bg-line-strong" />
                  ) : (
                    <button
                      key={it.label}
                      type="button"
                      role={it.checked !== undefined ? 'menuitemcheckbox' : 'menuitem'}
                      aria-checked={it.checked}
                      disabled={it.disabled}
                      onClick={() => {
                        setOpen(null)
                        it.action?.()
                      }}
                      className="flex h-6 w-full items-center gap-2 rounded-[5px] px-2 text-left hover:bg-accent-fill hover:text-white focus-visible:bg-accent-fill focus-visible:text-white focus-visible:outline-none disabled:text-ink-3 disabled:hover:bg-transparent"
                    >
                      <span className="w-3.5 shrink-0">{it.checked && <Check size={13} strokeWidth={2.4} aria-hidden />}</span>
                      <span className="flex-1 truncate">{it.label}</span>
                      {it.shortcut && <span className="pl-4 text-xs opacity-70">{it.shortcut}</span>}
                    </button>
                  ),
                )}
              </div>
            )}
          </div>
        ))}
      </nav>
      <StatusArea />
    </div>
  )
}

function StatusArea() {
  const ui = useUI()
  const online = useOnline()
  const battery = useBattery()
  const now = useClock()
  const date = now.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
  const time = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
  const BatteryIcon = !battery ? null : battery.charging ? BatteryCharging : battery.level > 0.66 ? BatteryFull : battery.level > 0.25 ? BatteryMedium : BatteryLow

  return (
    <div className="flex h-full items-center gap-0.5">
      <a
        href="/recruiter"
        onClick={(e) => {
          e.preventDefault()
          navigate('/recruiter')
        }}
        className="mr-1 flex h-[22px] items-center gap-1.5 rounded-[5px] px-2 font-medium text-accent hover:bg-fill-2"
      >
        <IdCard size={14} strokeWidth={2} aria-hidden />
        Recruiter View
      </a>
      <button type="button" aria-label="Search" onClick={() => ui.setSpotlight(true)} className="grid h-[22px] w-7 place-items-center rounded-[5px] hover:bg-fill-2">
        <Search size={14} strokeWidth={2.2} aria-hidden />
      </button>
      <span className="hidden h-[22px] w-7 place-items-center tablet:grid" role="img" aria-label={online ? 'Online' : 'Offline'} title={online ? 'Online' : 'Offline'}>
        {online ? <Wifi size={15} strokeWidth={2.2} aria-hidden /> : <WifiOff size={15} strokeWidth={2.2} className="text-ink-3" aria-hidden />}
      </span>
      {battery && BatteryIcon && (
        <span className="hidden h-[22px] items-center gap-1 px-1 text-xs tabular-nums desk:flex" role="img" aria-label={`Battery ${Math.round(battery.level * 100)} percent${battery.charging ? ', charging' : ''}`}>
          {Math.round(battery.level * 100)}%
          <BatteryIcon size={17} strokeWidth={1.8} aria-hidden />
        </span>
      )}
      <div className="relative">
        <button
          type="button"
          aria-label="Control Center"
          aria-expanded={ui.controlCenter}
          onClick={() => ui.setControlCenter((v) => !v)}
          className={`grid h-[22px] w-7 place-items-center rounded-[5px] hover:bg-fill-2 ${ui.controlCenter ? 'bg-fill-2' : ''}`}
        >
          <ToggleRight size={16} strokeWidth={2} aria-hidden />
        </button>
        {ui.controlCenter && <ControlCenter onClose={() => ui.setControlCenter(false)} />}
      </div>
      <time dateTime={now.toISOString()} className="px-2 tabular-nums">
        <span className="hidden desk:inline">{date}&nbsp;&nbsp;</span>
        {time}
      </time>
    </div>
  )
}
