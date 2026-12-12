import { AKLogo } from '../ui/AKLogo'
import { buttonClass } from '../ui/Button'
import { personal } from '../../data/personal'
import { experience } from '../../data/experience'
import { site } from '../../data/site'
import { navigate } from '../../hooks/useSystem'

export default function AboutThisMac() {
  const edu = personal.education
  const program = experience.find((e) => e.kind === 'Program')!
  const rows: [string, string][] = [
    ['Owner', personal.name],
    ['Education', `${edu.degree}, ${edu.short}, ${edu.period}`],
    ['CGPA', `${edu.cgpa} / ${edu.cgpaScale}`],
    ['Currently', `${program.organization} ${program.role}`],
    ['Built with', 'React, TypeScript, Tailwind CSS, Motion'],
  ]
  return (
    <div className="scroll-area flex h-full flex-col items-center px-6 pt-6 pb-5 text-center">
      <span className="grid size-20 place-items-center rounded-[22px] bg-gradient-to-b from-[#3d8bff] to-[#1a4fb5] text-white shadow-[inset_0_0.5px_0_rgb(255_255_255/0.5),0_6px_16px_-4px_rgb(0_0_0/0.4)]">
        <AKLogo size={44} />
      </span>
      <h2 className="display mt-4 text-2xl">Aayush OS</h2>
      <p className="text-sm text-ink-2">Version {site.version}</p>
      <dl className="mt-5 w-full space-y-1.5 text-left text-sm">
        {rows.map(([k, v]) => (
          <div key={k} className="grid grid-cols-[88px_1fr] gap-3">
            <dt className="text-right text-ink-3">{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
      <a
        href="/recruiter"
        onClick={(e) => {
          e.preventDefault()
          navigate('/recruiter')
        }}
        className={buttonClass('secondary', 'md', 'mt-6')}
      >
        More info in Recruiter View
      </a>
    </div>
  )
}
