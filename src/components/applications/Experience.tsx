import { useEffect, useRef, useState } from 'react'
import { MapPin } from 'lucide-react'
import type { AppProps } from '../../os/registry'
import { experience } from '../../data/experience'
import { Tag } from '../ui/Button'
import { Bullets, TechList } from './shared'

function OrgMark({ logo, monogram, name }: { logo: string; monogram: string; name: string }) {
  return logo ? (
    <img src={logo} alt={`${name} logo`} width={48} height={48} className="size-12 shrink-0 rounded-[11px] bg-white object-contain p-1.5" />
  ) : (
    <span
      className="grid size-12 shrink-0 place-items-center rounded-[11px] border border-line-strong bg-fill-2 text-sm font-semibold text-ink-2"
      title="Organisation logo placeholder: add a logo path in src/data/experience.ts"
      aria-hidden
    >
      {monogram}
    </span>
  )
}

export default function Experience({ payload, nonce }: AppProps) {
  const [highlight, setHighlight] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!payload.focus) return
    root.current?.querySelector(`#exp-${payload.focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setHighlight(payload.focus)
    const t = window.setTimeout(() => setHighlight(null), 1800)
    return () => window.clearTimeout(t)
  }, [payload.focus, nonce])

  return (
    <div ref={root} className="scroll-area h-full">
      <ol className="relative space-y-6 p-6 @3xl:p-8">
        {experience.map((e) => (
          <li
            key={e.id}
            id={`exp-${e.id}`}
            className={`scroll-mt-4 rounded-[14px] border p-5 transition-colors duration-700 @3xl:p-6 ${highlight === e.id ? 'border-accent bg-accent-soft' : 'border-line bg-fill'}`}
          >
            <div className="flex gap-4">
              <OrgMark logo={e.logo} monogram={e.monogram} name={e.organization} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="heading text-xl">{e.role}</h2>
                  <Tag tone={e.kind === 'Internship' ? 'accent' : 'neutral'}>{e.kind}</Tag>
                </div>
                <p className="mt-0.5 text-base font-medium">{e.organization}</p>
                <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-2">
                  <span className="tabular-nums">{e.period}</span>
                  {e.location && (
                    <span className="flex items-center gap-1">
                      <MapPin size={12} aria-hidden /> {e.location}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <p className="mt-4 max-w-[62ch] text-base leading-relaxed">{e.summary}</p>

            {e.selectionStages && (
              <div className="mt-4">
                <p className="text-sm font-semibold">How I was selected</p>
                <ol className="mt-2 grid gap-2 @xl:grid-cols-3">
                  {e.selectionStages.map((s, i) => (
                    <li key={s} className="rounded-panel border border-line bg-raised px-3 py-2">
                      <span className="text-xs text-ink-3 tabular-nums">Stage {i + 1}</span>
                      <p className="text-sm font-medium">{s}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}

            <div className="mt-4">
              <Bullets items={e.points} />
            </div>
            <div className="mt-4">
              <TechList ids={e.tech} size="sm" />
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
