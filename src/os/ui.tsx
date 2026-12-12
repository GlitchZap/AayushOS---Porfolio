import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react'

export interface Toast {
  id: number
  title: string
  body?: string
}

interface UI {
  spotlight: boolean
  setSpotlight: (v: boolean | ((v: boolean) => boolean)) => void
  controlCenter: boolean
  setControlCenter: (v: boolean | ((v: boolean) => boolean)) => void
  finderView: 'grid' | 'list'
  setFinderView: (v: 'grid' | 'list') => void
  toasts: Toast[]
  notify: (title: string, body?: string) => void
  dismiss: (id: number) => void
}

const UIContext = createContext<UI | null>(null)

export function UIProvider({ children }: { children: ReactNode }) {
  const [spotlight, setSpotlight] = useState(false)
  const [controlCenter, setControlCenter] = useState(false)
  const [finderView, setFinderView] = useState<'grid' | 'list'>('grid')
  const [toasts, setToasts] = useState<Toast[]>([])
  const seq = useRef(0)

  const dismiss = useCallback((id: number) => setToasts((t) => t.filter((x) => x.id !== id)), [])
  const notify = useCallback(
    (title: string, body?: string) => {
      const id = ++seq.current
      setToasts((t) => [...t.slice(-2), { id, title, body }])
      window.setTimeout(() => dismiss(id), 4200)
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({ spotlight, setSpotlight, controlCenter, setControlCenter, finderView, setFinderView, toasts, notify, dismiss }),
    [spotlight, controlCenter, finderView, toasts, notify, dismiss],
  )
  return <UIContext.Provider value={value}>{children}</UIContext.Provider>
}

/** Safe outside the provider (mobile, recruiter): falls back to no-ops. */
export function useUI(): UI {
  const ctx = useContext(UIContext)
  return (
    ctx ?? {
      spotlight: false,
      setSpotlight: () => {},
      controlCenter: false,
      setControlCenter: () => {},
      finderView: 'grid',
      setFinderView: () => {},
      toasts: [],
      notify: () => {},
      dismiss: () => {},
    }
  )
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}
