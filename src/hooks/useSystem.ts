import { useEffect, useState, useSyncExternalStore } from 'react'

/** Current time, re-rendering at each minute boundary (or second when asked). */
export function useClock(everySecond = false) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    let t: number
    const tick = () => {
      const d = new Date()
      setNow(d)
      const wait = everySecond ? 1000 - d.getMilliseconds() : 60_000 - (d.getSeconds() * 1000 + d.getMilliseconds())
      t = window.setTimeout(tick, wait + 5)
    }
    tick()
    return () => window.clearTimeout(t)
  }, [everySecond])
  return now
}

export const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)

/** Shortcut label for the platform: ⌘K on Apple devices, Ctrl K elsewhere. */
export function keyLabel(mod: 'cmd' | 'alt', key: string) {
  if (isMac) return `${mod === 'cmd' ? '⌘' : '⌥'}${key}`
  return `${mod === 'cmd' ? 'Ctrl' : 'Alt'}+${key}`
}

export function useOnline() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('online', cb)
      window.addEventListener('offline', cb)
      return () => {
        window.removeEventListener('online', cb)
        window.removeEventListener('offline', cb)
      }
    },
    () => navigator.onLine,
    () => true,
  )
}

interface BatteryLike extends EventTarget {
  level: number
  charging: boolean
}

/** Real battery state where the browser exposes it; null where it does not. */
export function useBattery() {
  const [state, setState] = useState<{ level: number; charging: boolean } | null>(null)
  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<BatteryLike> }
    if (!nav.getBattery) return
    let battery: BatteryLike | null = null
    const update = () => battery && setState({ level: battery.level, charging: battery.charging })
    nav
      .getBattery()
      .then((b) => {
        battery = b
        update()
        b.addEventListener('levelchange', update)
        b.addEventListener('chargingchange', update)
      })
      .catch(() => setState(null))
    return () => {
      battery?.removeEventListener('levelchange', update)
      battery?.removeEventListener('chargingchange', update)
    }
  }, [])
  return state
}

export function usePath() {
  return useSyncExternalStore(
    (cb) => {
      window.addEventListener('popstate', cb)
      return () => window.removeEventListener('popstate', cb)
    },
    () => window.location.pathname,
    () => '/',
  )
}

export function navigate(path: string) {
  if (window.location.pathname + window.location.search === path) return
  window.history.pushState(null, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
  window.scrollTo(0, 0)
}
