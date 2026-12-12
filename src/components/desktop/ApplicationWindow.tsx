import { memo, Suspense, useEffect, useRef, type PointerEvent as RPointerEvent } from 'react'
import { animate, motion, useMotionValue } from 'motion/react'
import { apps, appTitle } from '../../os/apps'
import { appComponents } from '../../os/registry'
import { clampRect, useWindowActions, type Win } from '../../os/windows'
import { useSettings } from '../../os/settings'
import { ErrorBoundary } from '../ui/ErrorBoundary'
import { genieFrame } from '../../lib/genie'

type Edge = { l?: boolean; r?: boolean; b?: boolean }

function vp() {
  return { vw: window.innerWidth, vh: window.innerHeight }
}

/** Where a minimized window goes: its tile in the dock, its app icon, or the dock's right end. */
function dockTarget(id: string): DOMRect {
  const el =
    document.querySelector<HTMLElement>(`[data-dock-min="${id}"]`) ??
    document.querySelector<HTMLElement>(`[data-dock="${id}"]`) ??
    document.querySelector<HTMLElement>('[data-dock-end]')
  return el?.getBoundingClientRect() ?? new DOMRect(window.innerWidth / 2 - 25, window.innerHeight - 60, 50, 50)
}

export function windowTitle(win: Win) {
  return appTitle(win.id, win.payload)
}

// Full class strings so Tailwind can see them. Inactive windows show grey lights until hovered.
const lights = {
  close: ['bg-[#ff5f57]', 'bg-[#4a4f59] light:bg-[#d4d6da] group-hover/tl:bg-[#ff5f57]'],
  min: ['bg-[#febc2e]', 'bg-[#4a4f59] light:bg-[#d4d6da] group-hover/tl:bg-[#febc2e]'],
  max: ['bg-[#28c840]', 'bg-[#4a4f59] light:bg-[#d4d6da] group-hover/tl:bg-[#28c840]'],
}

export const ApplicationWindow = memo(function ApplicationWindow({ win, focused }: { win: Win; focused: boolean }) {
  const { close, minimize, toggleMaximize, focus, setRect } = useWindowActions()
  const { reducedMotion } = useSettings()
  const meta = apps[win.id]
  const App = appComponents[win.id]
  const title = windowTitle(win)

  const x = useMotionValue(win.x)
  const y = useMotionValue(win.y)
  const w = useMotionValue(win.w)
  const h = useMotionValue(win.h)
  const scaleY = useMotionValue(1)
  const genie = useMotionValue(win.minimized ? 1 : 0)
  const el = useRef<HTMLElement>(null)
  const interacting = useRef(false)
  const wasMinimized = useRef(win.minimized)
  const genieTarget = useRef<DOMRect | null>(null)

  // Animate from the live on-screen value to the new target, so every change is interruptible.
  useEffect(() => {
    if (interacting.current) return
    const node = el.current
    if (wasMinimized.current !== win.minimized && node) {
      wasMinimized.current = win.minimized
      const r = { x: win.x, y: win.y, w: win.w, h: win.h }
      // Restore from the same spot the window went to; its dock tile is already gone by then.
      const target = win.minimized || !genieTarget.current ? dockTarget(win.id) : genieTarget.current
      genieTarget.current = target
      x.set(r.x)
      w.set(r.w)
      h.set(r.h)
      const apply = (p: number) => {
        if (p <= 0.001) {
          node.style.clipPath = ''
          node.style.visibility = ''
          scaleY.set(1)
          y.set(r.y)
          return
        }
        const f = genieFrame(p, r, target)
        node.style.clipPath = f.clip
        node.style.visibility = p >= 0.999 ? 'hidden' : ''
        scaleY.set(f.scaleY)
        y.set(f.y)
      }
      const to = win.minimized ? 1 : 0
      if (reducedMotion) {
        genie.set(to)
        apply(to)
        return
      }
      // Starts from the current progress, so restoring mid-minimize reverses smoothly.
      const run = animate(genie, to, { duration: win.minimized ? 0.62 : 0.52, ease: [0.45, 0, 0.55, 1], onUpdate: apply })
      return () => run.stop()
    }
    if (win.minimized) return
    const t = reducedMotion ? { duration: 0 } : { type: 'spring' as const, bounce: 0, duration: 0.42 }
    const runs = [animate(x, win.x, t), animate(y, win.y, t), animate(w, win.w, t), animate(h, win.h, t)]
    return () => runs.forEach((r) => r.stop())
  }, [win.x, win.y, win.w, win.h, win.minimized, win.id, reducedMotion, x, y, w, h, scaleY, genie])

  const commit = () => setRect(win.id, { x: x.get(), y: y.get(), w: w.get(), h: h.get() })

  function track(e: RPointerEvent, onMove: (dx: number, dy: number) => void, onEnd: (moved: boolean) => void) {
    const el = e.currentTarget as HTMLElement
    const sx = e.clientX
    const sy = e.clientY
    let moved = false
    el.setPointerCapture(e.pointerId)
    interacting.current = true
    const move = (ev: PointerEvent) => {
      const dx = ev.clientX - sx
      const dy = ev.clientY - sy
      if (!moved && Math.hypot(dx, dy) < 3) return
      moved = true
      onMove(dx, dy)
    }
    const up = () => {
      interacting.current = false
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      onEnd(moved)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }

  const onTitlePointerDown = (e: RPointerEvent) => {
    if (e.button !== 0 || (e.target as HTMLElement).closest('button,a,input')) return
    focus(win.id)
    let ox = x.get()
    let oy = y.get()
    let restored = !win.maximized
    const grabX = e.clientX
    track(
      e,
      (dx, dy) => {
        if (!restored && win.restore) {
          // Dragging a maximized window restores its size under the pointer, as on macOS.
          const ratio = (grabX - ox) / w.get()
          w.set(win.restore.w)
          h.set(win.restore.h)
          ox = grabX - ratio * win.restore.w
          oy = y.get()
          restored = true
        }
        const r = clampRect({ x: ox + dx, y: oy + dy, w: w.get(), h: h.get() }, vp(), meta.min)
        x.set(r.x)
        y.set(r.y)
      },
      (moved) => moved && commit(),
    )
  }

  const onResizePointerDown = (edge: Edge) => (e: RPointerEvent) => {
    if (e.button !== 0) return
    e.stopPropagation()
    focus(win.id)
    const o = { x: x.get(), w: w.get(), h: h.get() }
    const { vw, vh } = vp()
    track(
      e,
      (dx, dy) => {
        if (edge.r) w.set(Math.min(Math.max(meta.min[0], o.w + dx), vw - x.get()))
        if (edge.l) {
          const nw = Math.min(Math.max(meta.min[0], o.w - dx), o.x + o.w)
          w.set(nw)
          x.set(o.x + o.w - nw)
        }
        if (edge.b) h.set(Math.min(Math.max(meta.min[1], o.h + dy), vh - y.get()))
      },
      (moved) => moved && commit(),
    )
  }

  const i = focused ? 0 : 1
  return (
    <motion.section
      ref={el}
      aria-label={`${title} window`}
      inert={win.minimized}
      onPointerDownCapture={() => !focused && focus(win.id)}
      onFocusCapture={() => !focused && !win.minimized && focus(win.id)}
      className="absolute top-0 left-0 flex flex-col overflow-hidden rounded-window material-window"
      style={{
        x,
        y,
        width: w,
        height: h,
        scaleY,
        originY: 0,
        zIndex: win.z,
        boxShadow: focused ? 'var(--window-shadow)' : 'var(--window-shadow-idle)',
        pointerEvents: win.minimized ? 'none' : 'auto',
      }}
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.16 } }}
      transition={{ type: 'spring', bounce: 0, duration: 0.34 }}
    >
      <header
        onPointerDown={onTitlePointerDown}
        onDoubleClick={(e) => !(e.target as HTMLElement).closest('button') && toggleMaximize(win.id)}
        className="relative flex h-9 shrink-0 touch-none items-center border-b border-line px-3 select-none"
      >
        <div className="group/tl relative z-10 flex items-center gap-2">
          <button
            type="button"
            aria-label={`Close ${title}`}
            onClick={() => close(win.id)}
            className={`grid size-3 place-items-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.25)] ${lights.close[i]}`}
          >
            <svg viewBox="0 0 10 10" className="size-2 opacity-0 group-hover/tl:opacity-100" stroke="#4d0000" strokeWidth="1.4" aria-hidden>
              <path d="M3 3l4 4M7 3 3 7" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={`Minimize ${title}`}
            onClick={() => minimize(win.id)}
            className={`grid size-3 place-items-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.25)] ${lights.min[i]}`}
          >
            <svg viewBox="0 0 10 10" className="size-2 opacity-0 group-hover/tl:opacity-100" stroke="#5a3a00" strokeWidth="1.4" aria-hidden>
              <path d="M2.5 5h5" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={win.maximized ? `Restore ${title}` : `Maximize ${title}`}
            onClick={() => toggleMaximize(win.id)}
            className={`grid size-3 place-items-center rounded-full shadow-[inset_0_0_0_0.5px_rgb(0_0_0/0.25)] ${lights.max[i]}`}
          >
            <svg viewBox="0 0 10 10" className="size-2 opacity-0 group-hover/tl:opacity-100" fill="#0a4d12" aria-hidden>
              <path d="M2.6 2.6h3.6L2.6 6.2zM7.4 7.4H3.8l3.6-3.6z" />
            </svg>
          </button>
        </div>
        <h2 className={`pointer-events-none absolute inset-x-24 truncate text-center text-sm font-semibold ${focused ? 'text-ink' : 'text-ink-3'}`}>
          {title}
        </h2>
      </header>
      <div className="@container relative min-h-0 flex-1">
        <ErrorBoundary label={title}>
          <Suspense fallback={<div className="grid h-full place-items-center text-xs text-ink-3">Opening {title}</div>}>
            <App payload={win.payload} nonce={win.nonce} />
          </Suspense>
        </ErrorBoundary>
      </div>
      {!win.maximized && (
        <>
          <div onPointerDown={onResizePointerDown({ r: true })} className="absolute top-9 right-0 bottom-3 w-1.5 cursor-ew-resize touch-none" aria-hidden />
          <div onPointerDown={onResizePointerDown({ l: true })} className="absolute top-9 bottom-3 left-0 w-1.5 cursor-ew-resize touch-none" aria-hidden />
          <div onPointerDown={onResizePointerDown({ b: true })} className="absolute right-3 bottom-0 left-3 h-1.5 cursor-ns-resize touch-none" aria-hidden />
          <div onPointerDown={onResizePointerDown({ r: true, b: true })} className="absolute right-0 bottom-0 size-3.5 cursor-nwse-resize touch-none" aria-hidden />
          <div onPointerDown={onResizePointerDown({ l: true, b: true })} className="absolute bottom-0 left-0 size-3.5 cursor-nesw-resize touch-none" aria-hidden />
        </>
      )}
    </motion.section>
  )
})
