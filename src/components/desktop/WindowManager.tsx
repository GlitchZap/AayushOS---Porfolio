import { AnimatePresence } from 'motion/react'
import { useWindows } from '../../os/windows'
import { ApplicationWindow } from './ApplicationWindow'

export function WindowManager() {
  const { wins, focused } = useWindows()
  return (
    <div className="pointer-events-none absolute inset-0">
      <AnimatePresence>
        {wins.map((w) => (
          <ApplicationWindow key={w.id} win={w} focused={focused === w.id} />
        ))}
      </AnimatePresence>
    </div>
  )
}
