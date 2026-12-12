import { ImageOff } from 'lucide-react'
import type { ReactNode } from 'react'

/** Marks content the owner still needs to supply. Never styled to pass as the real thing. */
export function PlaceholderNote({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <p className={`placeholder-box rounded-control px-3 py-2 text-xs leading-relaxed ${className}`}>
      <span className="font-semibold text-ink-2">Placeholder: </span>
      {children}
    </p>
  )
}

export function ImagePlaceholder({ label, path, className = '' }: { label: string; path: string; className?: string }) {
  return (
    <div
      role="img"
      aria-label={`Placeholder for ${label}`}
      className={`placeholder-box flex flex-col items-center justify-center gap-1.5 p-4 text-center ${className}`}
    >
      <ImageOff size={18} strokeWidth={1.6} aria-hidden />
      <span className="text-xs font-medium text-ink-2">{label}</span>
      <span className="max-w-[22ch] text-2xs break-all">{path}</span>
    </div>
  )
}
