import { GraduationCap, MapPin } from 'lucide-react'
import { personal } from '../../data/personal'
import { Tag } from '../ui/Button'
import { Section } from './shared'

export default function AboutMe() {
  const edu = personal.education
  const thisYear = new Date().getFullYear()
  return (
    <div className="scroll-area h-full">
      <div className="grid gap-8 p-6 @3xl:grid-cols-[230px_minmax(0,1fr)] @3xl:gap-10 @3xl:p-8">
        <aside className="space-y-5">
          <img src={personal.photo.src} alt={personal.photo.alt} width={168} height={168} className="size-[168px] rounded-full bg-[#3f7fd3] object-cover" />
          <div>
            <h1 className="display text-3xl">{personal.name}</h1>
            <p className="mt-1.5 flex items-center gap-1.5 text-sm text-ink-2">
              <MapPin size={13} aria-hidden /> {personal.location}
            </p>
          </div>
          <ul className="space-y-1 text-sm text-ink-2">
            {personal.roles.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <div className="rounded-panel border border-line bg-fill p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-2">
              <GraduationCap size={14} aria-hidden /> Education
            </p>
            <p className="mt-2 text-sm font-semibold">{edu.institution}</p>
            <p className="text-sm text-ink-2">{edu.degree}</p>
            <p className="text-sm text-ink-2">{edu.period}</p>
            <p className="mt-3 flex items-baseline gap-1.5">
              <span className="display text-3xl tabular-nums">{edu.cgpa}</span>
              <span className="text-sm text-ink-2">/ {edu.cgpaScale} CGPA</span>
            </p>
          </div>
        </aside>

        <div className="min-w-0 space-y-8">
          <section aria-label="Introduction" className="space-y-3">
            {personal.intro.map((p, i) => (
              <p key={i} className={`max-w-[62ch] leading-relaxed ${i === 0 ? 'text-xl text-ink' : 'text-base text-ink-2'}`}>
                {p}
              </p>
            ))}
          </section>

          <div className="grid gap-8 @2xl:grid-cols-2">
            <Section title="Interests">
              <ul className="flex flex-wrap gap-1.5">
                {personal.interests.map((i) => (
                  <li key={i}>
                    <Tag>{i}</Tag>
                  </li>
                ))}
              </ul>
            </Section>
            <Section title="Currently exploring">
              <ul className="space-y-1.5 text-base text-ink-2">
                {personal.exploring.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </Section>
          </div>

          <div className="grid gap-8 @2xl:grid-cols-2">
            <Section title="How I work">
              <p className="text-base leading-relaxed text-ink-2">{personal.philosophy}</p>
            </Section>
            <Section title="Where I’m headed">
              <p className="text-base leading-relaxed text-ink-2">{personal.direction}</p>
            </Section>
          </div>

          <Section title="Timeline">
            <ol className="relative ml-1 border-l border-line-strong">
              {personal.timeline.map((t) => {
                const future = Number(t.year) > thisYear
                return (
                  <li key={t.year} className="relative pb-5 pl-6 last:pb-0">
                    <span
                      className={`absolute top-1.5 -left-[5px] size-[9px] rounded-full ${future ? 'border border-ink-3 bg-surface-solid' : 'bg-accent'}`}
                      aria-hidden
                    />
                    <p className="text-sm font-semibold tabular-nums">
                      {t.year}
                      {future && <span className="ml-2 font-normal text-ink-3">Expected</span>}
                    </p>
                    <p className="mt-0.5 max-w-[60ch] text-base text-ink-2">{t.text}</p>
                  </li>
                )
              })}
            </ol>
          </Section>
        </div>
      </div>
    </div>
  )
}
