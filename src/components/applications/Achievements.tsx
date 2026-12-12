import { useEffect, useRef, useState } from 'react'
import { Award, Medal } from 'lucide-react'
import type { AppProps } from '../../os/registry'
import { achievements } from '../../data/achievements'
import { certifications } from '../../data/certifications'

export default function Achievements({ payload, nonce }: AppProps) {
  const [highlight, setHighlight] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!payload.focus) return
    root.current?.querySelector(`#ach-${payload.focus}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    setHighlight(payload.focus)
    const t = window.setTimeout(() => setHighlight(null), 1800)
    return () => window.clearTimeout(t)
  }, [payload.focus, nonce])

  const ring = (id: string) => (highlight === id ? 'ring-2 ring-accent' : '')

  return (
    <div ref={root} className="scroll-area h-full">
      <div className="space-y-8 p-6 @3xl:p-8">
        <section aria-labelledby="hackathons">
          <h2 id="hackathons" className="heading mb-1 text-xl">
            Awards and leadership
          </h2>
          <p className="mb-4 text-sm text-ink-2">Competition results, selections and roles.</p>
          <ul className="grid gap-3 @2xl:grid-cols-2">
            {achievements.map((a) => (
              <li
                key={a.id}
                id={`ach-${a.id}`}
                className={`relative flex gap-4 overflow-hidden rounded-panel border border-amber/25 bg-gradient-to-b from-amber-soft to-transparent p-4 transition-shadow ${ring(a.id)}`}
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-b from-[#ffd774] to-[#c9860c] text-[#4a2f00] shadow-[inset_0_1px_0_rgb(255_255_255/0.5),0_2px_6px_rgb(0_0_0/0.25)]">
                  <Medal size={20} aria-hidden />
                </span>
                <div className="min-w-0">
                  <p className="text-base font-semibold text-amber">{a.result}</p>
                  <h3 className="mt-0.5 text-sm font-semibold">{a.title}</h3>
                  <p className="text-xs text-ink-3">
                    {a.organization}
                    {a.year && `, ${a.year}`}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-2">{a.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="certs">
          <h2 id="certs" className="heading mb-1 text-xl">
            Certifications
          </h2>
          <p className="mb-4 text-sm text-ink-2">Courses and programs completed with a certificate.</p>
          <ul className="grid gap-4 @2xl:grid-cols-2">
            {certifications.map((c) => (
              <li key={c.id} id={`ach-${c.id}`} className={`overflow-hidden rounded-panel border border-line bg-fill transition-shadow ${ring(c.id)}`}>
                {c.certificateImage && (
                  <img src={c.certificateImage} alt={`${c.title} certificate`} loading="lazy" className="aspect-[1.41] w-full bg-white object-contain" />
                )}
                <div className="flex gap-3 p-4">
                  <Award size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden />
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">{c.title}</h3>
                    <p className="text-xs text-ink-3">
                      {c.organization}
                      {c.result && `, ${c.result}`}
                      {c.year && `, ${c.year}`}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-2">{c.description}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
