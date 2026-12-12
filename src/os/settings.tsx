import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'
import { useMediaQuery } from '../hooks/useMediaQuery'

export const wallpapers = [
  { id: 'flow', name: 'Flow' },
  { id: 'sorbet', name: 'Sorbet' },
  { id: 'midnight', name: 'Midnight' },
  { id: 'harbor', name: 'Harbor' },
  { id: 'graphite', name: 'Graphite' },
  { id: 'daybreak', name: 'Daybreak' },
] as const
export type WallpaperId = (typeof wallpapers)[number]['id']

export interface Settings {
  theme: 'dark' | 'light'
  wallpaper: WallpaperId
  /** null follows the system setting. */
  reduceMotion: boolean | null
  iconSize: 'small' | 'medium' | 'large'
  showWidgets: boolean
  bootScreen: boolean
}

const defaults: Settings = {
  theme: 'dark',
  wallpaper: 'flow',
  reduceMotion: null,
  iconSize: 'medium',
  showWidgets: true,
  bootScreen: true,
}

const KEY = 'aos.settings'

function load(): Settings {
  try {
    const raw = typeof localStorage !== 'undefined' ? localStorage.getItem(KEY) : null
    if (!raw) return defaults
    const parsed = JSON.parse(raw) as Partial<Settings>
    const s = { ...defaults, ...parsed }
    if (!wallpapers.some((w) => w.id === s.wallpaper)) s.wallpaper = defaults.wallpaper
    if (s.theme !== 'dark' && s.theme !== 'light') s.theme = defaults.theme
    return s
  } catch {
    return defaults
  }
}

interface Ctx {
  settings: Settings
  update: (patch: Partial<Settings>) => void
  /** Effective value: the user's choice, or the system setting when unset. */
  reducedMotion: boolean
}

const SettingsContext = createContext<Ctx | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(load)
  const systemReduced = useMediaQuery('(prefers-reduced-motion: reduce)')
  const reducedMotion = settings.reduceMotion ?? systemReduced

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(settings))
    } catch {
      /* storage can be unavailable in private modes; settings still work for the session */
    }
  }, [settings])

  useEffect(() => {
    const root = document.documentElement
    if (root.dataset.theme !== settings.theme) {
      root.classList.add('theme-transition')
      root.dataset.theme = settings.theme
      const t = window.setTimeout(() => root.classList.remove('theme-transition'), 320)
      return () => window.clearTimeout(t)
    }
  }, [settings.theme])

  useEffect(() => {
    document.documentElement.dataset.motion = reducedMotion ? 'reduced' : 'full'
  }, [reducedMotion])

  const value = useMemo<Ctx>(
    () => ({ settings, reducedMotion, update: (patch) => setSettings((s) => ({ ...s, ...patch })) }),
    [settings, reducedMotion],
  )

  return (
    <SettingsContext.Provider value={value}>
      <MotionConfig reducedMotion={reducedMotion ? 'always' : 'never'}>{children}</MotionConfig>
    </SettingsContext.Provider>
  )
}

export function useSettings() {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
