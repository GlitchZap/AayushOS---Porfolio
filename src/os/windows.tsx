import { createContext, useContext, useMemo, useReducer, type ReactNode } from 'react'
import { apps, type AppId, type Payload } from './apps'

export const MENUBAR_H = 28
export const DOCK_RESERVE = 88

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}
export interface Win extends Rect {
  id: AppId
  z: number
  minimized: boolean
  maximized: boolean
  restore: Rect | null
  payload: Payload
  /** Bumps on every open() so an already-open app can react to new payloads. */
  nonce: number
}
interface State {
  wins: Win[]
  z: number
  focused: AppId | null
}
type Viewport = { vw: number; vh: number }
type Action =
  | ({ t: 'open'; id: AppId; payload?: Payload } & Viewport)
  | { t: 'close'; id: AppId }
  | { t: 'focus'; id: AppId }
  | { t: 'minimize'; id: AppId }
  | ({ t: 'maximize'; id: AppId } & Viewport)
  | { t: 'rect'; id: AppId; rect: Rect }
  | { t: 'minimizeAll' }
  | ({ t: 'clamp' } & Viewport)

export function maxRect({ vw, vh }: Viewport): Rect {
  return { x: 0, y: MENUBAR_H, w: vw, h: vh - MENUBAR_H - DOCK_RESERVE }
}

/** Keep at least the title bar reachable, whatever the viewport does. */
export function clampRect(r: Rect, { vw, vh }: Viewport, min: [number, number]): Rect {
  const w = Math.max(min[0], Math.min(r.w, vw))
  const h = Math.max(min[1], Math.min(r.h, vh - MENUBAR_H))
  const x = Math.min(Math.max(r.x, -w + 120), vw - 120)
  const y = Math.min(Math.max(r.y, MENUBAR_H), vh - 48)
  return { x, y, w, h }
}

function topVisible(wins: Win[], except?: AppId): AppId | null {
  const v = wins.filter((w) => !w.minimized && w.id !== except).sort((a, b) => b.z - a.z)
  return v[0]?.id ?? null
}

function reducer(s: State, a: Action): State {
  switch (a.t) {
    case 'open': {
      const z = s.z + 1
      const existing = s.wins.find((w) => w.id === a.id)
      if (existing) {
        return {
          ...s,
          z,
          focused: a.id,
          wins: s.wins.map((w) =>
            w.id === a.id ? { ...w, z, minimized: false, payload: a.payload ?? w.payload, nonce: w.nonce + 1 } : w,
          ),
        }
      }
      const meta = apps[a.id]
      const avail = { w: a.vw - 48, h: a.vh - MENUBAR_H - DOCK_RESERVE - 24 }
      const w = Math.max(Math.min(meta.size[0], avail.w), Math.min(meta.min[0], a.vw))
      const h = Math.max(Math.min(meta.size[1], avail.h), Math.min(meta.min[1], a.vh - MENUBAR_H))
      const step = (s.wins.filter((x) => !x.minimized).length % 6) * 28
      const x = Math.max(12, Math.round((a.vw - w) / 2) + step - 56)
      const y = Math.max(MENUBAR_H + 12, Math.round(MENUBAR_H + (a.vh - MENUBAR_H - DOCK_RESERVE - h) / 2) + step - 28)
      const win: Win = { id: a.id, x, y, w, h, z, minimized: false, maximized: false, restore: null, payload: a.payload ?? {}, nonce: 1 }
      return { ...s, z, focused: a.id, wins: [...s.wins, { ...win, ...clampRect(win, a, meta.min) }] }
    }
    case 'close': {
      const wins = s.wins.filter((w) => w.id !== a.id)
      return { ...s, wins, focused: s.focused === a.id ? topVisible(wins) : s.focused }
    }
    case 'focus': {
      if (s.focused === a.id && s.wins.find((w) => w.id === a.id)?.z === s.z) return s
      const z = s.z + 1
      return { ...s, z, focused: a.id, wins: s.wins.map((w) => (w.id === a.id ? { ...w, z, minimized: false } : w)) }
    }
    case 'minimize': {
      const wins = s.wins.map((w) => (w.id === a.id ? { ...w, minimized: true } : w))
      return { ...s, wins, focused: s.focused === a.id ? topVisible(wins, a.id) : s.focused }
    }
    case 'maximize': {
      const z = s.z + 1
      return {
        ...s,
        z,
        focused: a.id,
        wins: s.wins.map((w) => {
          if (w.id !== a.id) return w
          if (w.maximized && w.restore) return { ...w, ...w.restore, z, maximized: false, restore: null, minimized: false }
          return { ...w, ...maxRect(a), z, maximized: true, minimized: false, restore: { x: w.x, y: w.y, w: w.w, h: w.h } }
        }),
      }
    }
    case 'rect':
      return { ...s, wins: s.wins.map((w) => (w.id === a.id ? { ...w, ...a.rect, maximized: false, restore: null } : w)) }
    case 'minimizeAll':
      return { ...s, focused: null, wins: s.wins.map((w) => ({ ...w, minimized: true })) }
    case 'clamp':
      return {
        ...s,
        wins: s.wins.map((w) => (w.maximized ? { ...w, ...maxRect(a) } : { ...w, ...clampRect(w, a, apps[w.id].min) })),
      }
  }
}

function viewport(): Viewport {
  return { vw: window.innerWidth, vh: window.innerHeight }
}

export interface WindowActions {
  open: (id: AppId, payload?: Payload) => void
  close: (id: AppId) => void
  focus: (id: AppId) => void
  minimize: (id: AppId) => void
  toggleMaximize: (id: AppId) => void
  setRect: (id: AppId, rect: Rect) => void
  minimizeAll: () => void
  clampAll: () => void
}

const StateCtx = createContext<State | null>(null)
const ActionsCtx = createContext<WindowActions | null>(null)

export function WindowProvider({ children, initial }: { children: ReactNode; initial?: { id: AppId; payload?: Payload } }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => {
    const s: State = { wins: [], z: 0, focused: null }
    return initial ? reducer(s, { t: 'open', ...initial, ...viewport() }) : s
  })
  const actions = useMemo<WindowActions>(
    () => ({
      open: (id, payload) => dispatch({ t: 'open', id, payload, ...viewport() }),
      close: (id) => dispatch({ t: 'close', id }),
      focus: (id) => dispatch({ t: 'focus', id }),
      minimize: (id) => dispatch({ t: 'minimize', id }),
      toggleMaximize: (id) => dispatch({ t: 'maximize', id, ...viewport() }),
      setRect: (id, rect) => dispatch({ t: 'rect', id, rect }),
      minimizeAll: () => dispatch({ t: 'minimizeAll' }),
      clampAll: () => dispatch({ t: 'clamp', ...viewport() }),
    }),
    [],
  )
  return (
    <ActionsCtx.Provider value={actions}>
      <StateCtx.Provider value={state}>{children}</StateCtx.Provider>
    </ActionsCtx.Provider>
  )
}

export function useWindows() {
  const s = useContext(StateCtx)
  if (!s) throw new Error('useWindows must be used inside WindowProvider')
  return s
}

export function useWindowActions() {
  const a = useContext(ActionsCtx)
  if (!a) throw new Error('useWindowActions must be used inside WindowProvider')
  return a
}

/** Lets an app open another app. Mobile supplies its own implementation. */
export const OpenAppContext = createContext<(id: AppId, payload?: Payload) => void>(() => {})
export const useOpenApp = () => useContext(OpenAppContext)
/** Lets an app leave itself: closes the window on desktop, returns home on mobile. */
export const ExitAppContext = createContext<(id: AppId) => void>(() => {})
export const useExitApp = () => useContext(ExitAppContext)
