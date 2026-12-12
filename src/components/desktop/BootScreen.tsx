import { useEffect } from 'react'
import { motion } from 'motion/react'
import { AKLogo } from '../ui/AKLogo'

/** About a second long, skippable with any key or click, shown once per visit. */
export function BootScreen({ onDone }: { onDone: () => void }) {
  useEffect(() => {
    const t = window.setTimeout(onDone, 1150)
    const skip = () => onDone()
    window.addEventListener('keydown', skip)
    window.addEventListener('pointerdown', skip)
    return () => {
      window.clearTimeout(t)
      window.removeEventListener('keydown', skip)
      window.removeEventListener('pointerdown', skip)
    }
  }, [onDone])

  return (
    <motion.div
      className="fixed inset-0 z-[100002] flex flex-col items-center justify-center bg-[#05080f] text-[#eceef3]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      aria-label="Starting Aayush OS"
      role="status"
    >
      <AKLogo size={64} />
      <div className="mt-10 h-1 w-44 overflow-hidden rounded-full bg-white/15">
        <motion.div className="h-full bg-white/85" initial={{ width: '6%' }} animate={{ width: '100%' }} transition={{ duration: 1, ease: [0.4, 0, 0.2, 1] }} />
      </div>
      <p className="absolute bottom-8 text-xs text-white/45">Click or press any key to skip</p>
    </motion.div>
  )
}
