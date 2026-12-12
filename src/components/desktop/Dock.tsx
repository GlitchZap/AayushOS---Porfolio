import { useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { apps, dockOrder, type AppId } from '../../os/apps'
import { useWindowActions, useWindows } from '../../os/windows'
import { useSettings } from '../../os/settings'
import { AppIcon } from '../ui/Icons'
import { windowTitle } from './ApplicationWindow'

const BASE = 50
const PEAK = 76
const RANGE = 150
function DockItem({
  app,
  label,
  mouseX,
  magnify,
  running,
  dataAttr,
  onClick,
}: {
  app: AppId
  label: string
  mouseX: MotionValue<number>
  magnify: boolean
  running: boolean
  dataAttr: Record<string, string>
  onClick: () => void
}) {
  const ref = useRef<HTMLButtonElement>(null)
  const distance = useTransform(mouseX, (mx) => {
    const r = ref.current?.getBoundingClientRect()
    return r ? mx - (r.left + r.width / 2) : Infinity
  })
  // Cosine falloff: neighbours grow a little, the hovered icon most.
  const target = useTransform(distance, (d) => (Math.abs(d) > RANGE ? BASE : BASE + (PEAK - BASE) * (0.5 + 0.5 * Math.cos((Math.PI * d) / RANGE))))
  const size = useSpring(target, { stiffness: 420, damping: 32, mass: 0.6 })

  return (
    <div className="group relative flex flex-col items-center">
      <span
        role="tooltip"
        className="material-popover pointer-events-none absolute -top-9 rounded-[8px] px-2.5 py-1 text-xs font-medium whitespace-nowrap opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {label}
      </span>
      <motion.button
        ref={ref}
        type="button"
        aria-label={`${label}${running ? ', open' : ''}`}
        onClick={onClick}
        whileTap={{ scale: 0.9 }}
        style={magnify ? { width: size, height: size } : { width: BASE, height: BASE }}
        className="flex items-end justify-center rounded-[12px] focus-visible:outline-offset-4"
        {...dataAttr}
      >
        <AppIcon app={app} fluid />
      </motion.button>
      <span className={`mt-1 size-1 rounded-full ${running ? 'bg-ink' : 'bg-transparent'}`} aria-hidden />
    </div>
  )
}

export function Dock() {
  const { wins } = useWindows()
  const { open } = useWindowActions()
  const { reducedMotion } = useSettings()
  const mouseX = useMotionValue(Infinity)
  const magnify = !reducedMotion

  const isOpen = (id: AppId) => wins.some((w) => w.id === id)
  const extra = wins.filter((w) => !apps[w.id].inDock && !w.minimized).map((w) => w.id)
  const minimized = wins.filter((w) => w.minimized)
  return (
    <nav aria-label="Dock" className="pointer-events-none fixed inset-x-0 bottom-2 z-[100000] flex justify-center">
      <div
        onPointerMove={(e) => e.pointerType === 'mouse' && mouseX.set(e.clientX)}
        onPointerLeave={() => mouseX.set(Infinity)}
        className="glass pointer-events-auto flex h-[66px] items-end gap-1.5 rounded-[26px] px-2 pb-0.5"
      >
        {dockOrder.map((id) => (
          <DockItem key={id} app={id} label={apps[id].title} mouseX={mouseX} magnify={magnify} running={isOpen(id)} dataAttr={{ 'data-dock': id }} onClick={() => open(id)} />
        ))}
        {extra.map((id) => {
          const w = wins.find((x) => x.id === id)!
          return <DockItem key={id} app={id} label={windowTitle(w)} mouseX={mouseX} magnify={magnify} running dataAttr={{ 'data-dock': id }} onClick={() => open(id)} />
        })}
        {minimized.length > 0 && <div className="mx-1 mb-2.5 h-10 w-px self-end bg-line-strong" aria-hidden />}
        {minimized.map((w) => (
          <DockItem
            key={`min-${w.id}`}
            app={w.id}
            label={`${windowTitle(w)} (minimized)`}
            mouseX={mouseX}
            magnify={magnify}
            running={false}
            dataAttr={{ 'data-dock-min': w.id }}
            onClick={() => open(w.id)}
          />
        ))}
        <span className="w-0 self-stretch" data-dock-end aria-hidden />
      </div>
    </nav>
  )
}
