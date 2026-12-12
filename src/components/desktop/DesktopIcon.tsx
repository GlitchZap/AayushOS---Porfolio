import { useRef, type KeyboardEvent, type ReactNode } from 'react'
import type { AppId, Payload } from '../../os/apps'
import { personal } from '../../data/personal'
import { AppIcon, DocumentIcon, FolderIcon } from '../ui/Icons'

export interface DesktopItem {
  id: string
  label: string
  icon: 'photo' | 'folder' | 'pdf' | AppId | 'recruiter'
  target: { app: AppId; payload?: Payload } | { route: '/recruiter' }
}

export const desktopItems: DesktopItem[] = [
  { id: 'about', label: 'About Me', icon: 'photo', target: { app: 'about' } },
  { id: 'projects', label: 'My Projects', icon: 'folder', target: { app: 'finder', payload: { location: 'all' } } },
  { id: 'experience', label: 'Experience', icon: 'folder', target: { app: 'experience' } },
  { id: 'tech', label: 'Technology Stack', icon: 'folder', target: { app: 'tech' } },
  { id: 'achievements', label: 'Achievements', icon: 'folder', target: { app: 'achievements' } },
  { id: 'resume', label: 'Resume', icon: 'pdf', target: { app: 'resume' } },
  { id: 'contact', label: 'Contact', icon: 'contact', target: { app: 'contact' } },
  { id: 'terminal', label: 'Terminal', icon: 'terminal', target: { app: 'terminal' } },
  { id: 'recruiter', label: 'Recruiter View', icon: 'recruiter', target: { route: '/recruiter' } },
]

const sizes = { small: 44, medium: 54, large: 66 }

function Glyph({ icon, size }: { icon: DesktopItem['icon']; size: number }): ReactNode {
  if (icon === 'photo')
    return (
      <img
        src={personal.photo.tiny}
        alt=""
        width={size}
        height={size}
        className="rounded-full bg-[#3f7fd3] shadow-[0_0_0_2px_#fff,0_2px_8px_rgb(0_0_0/0.35)]"
        style={{ width: size * 0.86, height: size * 0.86 }}
        draggable={false}
      />
    )
  if (icon === 'folder') return <FolderIcon size={size} />
  if (icon === 'pdf') return <DocumentIcon size={size} />
  return <AppIcon app={icon} size={size * 0.86} />
}

export function DesktopIcons({
  selected,
  onSelect,
  onOpen,
  iconSize,
}: {
  selected: string | null
  onSelect: (id: string | null) => void
  onOpen: (item: DesktopItem) => void
  iconSize: keyof typeof sizes
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const size = sizes[iconSize]

  const onKey = (e: KeyboardEvent, i: number) => {
    const move = (j: number) => {
      const k = (j + desktopItems.length) % desktopItems.length
      refs.current[k]?.focus()
      onSelect(desktopItems[k].id)
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowRight') (e.preventDefault(), move(i + 1))
    else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') (e.preventDefault(), move(i - 1))
    else if (e.key === 'Enter') (e.preventDefault(), onOpen(desktopItems[i]))
  }

  return (
    <ul
      aria-label="Desktop items. Double-click or press Enter to open."
      className="absolute top-10 right-3 bottom-24 grid auto-cols-[96px] grid-flow-col content-start gap-y-1 [direction:rtl]"
      style={{ gridTemplateRows: `repeat(auto-fill, ${size + 44}px)` }}
    >
      {desktopItems.map((item, i) => {
        const isSel = selected === item.id
        return (
          <li key={item.id} className="[direction:ltr]">
            <button
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              aria-pressed={isSel}
              onClick={(e) => {
                e.stopPropagation()
                onSelect(item.id)
              }}
              onPointerUp={(e) => e.pointerType === 'touch' && onOpen(item)}
              onDoubleClick={() => onOpen(item)}
              onKeyDown={(e) => onKey(e, i)}
              onFocus={() => onSelect(item.id)}
              className="flex w-[96px] flex-col items-center gap-1 rounded-[6px] p-1 select-none focus-visible:outline-none"
            >
              <span className={`grid place-items-center rounded-[8px] p-1 ${isSel ? 'bg-black/30 light:bg-black/15' : ''}`} style={{ width: size + 10, height: size + 10 }}>
                <Glyph icon={item.icon} size={size} />
              </span>
              <span
                className={`line-clamp-2 max-w-full rounded-[4px] px-1.5 text-center text-xs leading-[1.3] font-medium [text-shadow:0_1px_2px_rgb(0_0_0/0.65)] ${
                  isSel ? 'bg-accent-fill text-white [text-shadow:none]' : 'text-white light:text-ink light:[text-shadow:0_1px_1px_rgb(255_255_255/0.7)]'
                }`}
              >
                {item.label}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
