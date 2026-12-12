import { useEffect, useRef, type ReactNode } from 'react'
import { Moon, Sun } from 'lucide-react'
import { useSettings, wallpapers, type Settings } from '../../os/settings'
import { useWindowActions } from '../../os/windows'

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { value: T; label: ReactNode }[]; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-0.5 rounded-control bg-fill p-0.5">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={`flex h-7 items-center justify-center gap-1.5 rounded-[5px] text-xs font-medium ${
            value === o.value ? 'bg-raised text-ink shadow-[0_0.5px_2px_rgb(0_0_0/0.25),inset_0_0.5px_0_rgb(255_255_255/0.08)] light:bg-white' : 'text-ink-2 hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Check({ label, hint, checked, onChange }: { label: string; hint?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-start gap-2.5 py-1">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-3.5 rounded-[4px] accent-[var(--accent-fill)]" />
      <span>
        <span className="block text-sm">{label}</span>
        {hint && <span className="block text-xs text-ink-3">{hint}</span>}
      </span>
    </label>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2 rounded-panel bg-fill p-3">
      <h3 className="text-xs font-semibold text-ink-2">{title}</h3>
      {children}
    </section>
  )
}

export function ControlCenter({ onClose }: { onClose: () => void }) {
  const { settings, update } = useSettings()
  const win = useWindowActions()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('button,input')?.focus()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    const onDown = (e: PointerEvent) => {
      const t = e.target as HTMLElement
      if (!ref.current?.contains(t) && !t.closest('[aria-label="Control Center"]')) onClose()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [onClose])

  const motionValue = settings.reduceMotion === null ? 'system' : settings.reduceMotion ? 'reduced' : 'full'

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label="Control Center"
      className="material-popover absolute top-[26px] right-0 w-[318px] space-y-2 rounded-[14px] p-2.5 text-sm"
    >
      <Section title="Appearance">
        <Segmented<Settings['theme']>
          label="Appearance"
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={[
            { value: 'dark', label: (<><Moon size={13} aria-hidden /> Dark</>) },
            { value: 'light', label: (<><Sun size={13} aria-hidden /> Light</>) },
          ]}
        />
      </Section>
      <Section title="Wallpaper">
        <div role="radiogroup" aria-label="Wallpaper" className="grid grid-cols-4 gap-2">
          {wallpapers.map((w) => (
            <button
              key={w.id}
              type="button"
              role="radio"
              aria-checked={settings.wallpaper === w.id}
              onClick={() => update({ wallpaper: w.id })}
              className="group flex flex-col items-center gap-1"
            >
              <span
                className={`block aspect-[4/3] w-full rounded-[6px] bg-cover bg-center ring-offset-1 ring-offset-transparent ${
                  settings.wallpaper === w.id ? 'ring-2 ring-accent' : 'ring-1 ring-line-strong group-hover:ring-ink-3'
                }`}
                style={{ backgroundImage: `url(/wallpapers/${w.id}.svg)` }}
              />
              <span className={`text-2xs ${settings.wallpaper === w.id ? 'text-ink' : 'text-ink-3'}`}>{w.name}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Desktop">
        <Segmented<Settings['iconSize']>
          label="Icon size"
          value={settings.iconSize}
          onChange={(iconSize) => update({ iconSize })}
          options={[
            { value: 'small', label: 'Small icons' },
            { value: 'medium', label: 'Medium' },
            { value: 'large', label: 'Large' },
          ]}
        />
        <Check label="Show widgets" checked={settings.showWidgets} onChange={(showWidgets) => update({ showWidgets })} />
        <Check label="Show startup screen" hint="Plays once per visit, skippable" checked={settings.bootScreen} onChange={(bootScreen) => update({ bootScreen })} />
      </Section>
      <Section title="Motion">
        <Segmented
          label="Motion"
          value={motionValue}
          onChange={(v) => update({ reduceMotion: v === 'system' ? null : v === 'reduced' })}
          options={[
            { value: 'system', label: 'System' },
            { value: 'reduced', label: 'Reduced' },
            { value: 'full', label: 'Full' },
          ]}
        />
      </Section>
      <div className="flex gap-2 pt-0.5">
        <button type="button" onClick={() => (onClose(), win.open('aboutmac'))} className="h-8 flex-1 rounded-control bg-fill text-xs font-medium hover:bg-fill-2">
          About This Mac
        </button>
        <button type="button" onClick={() => (onClose(), win.open('shortcuts'))} className="h-8 flex-1 rounded-control bg-fill text-xs font-medium hover:bg-fill-2">
          Keyboard Shortcuts
        </button>
      </div>
    </div>
  )
}
