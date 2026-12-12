import type { AppId, Payload } from '../os/apps'
import { personal } from '../data/personal'
import { projects } from '../data/projects'
import { experience } from '../data/experience'
import { tech, techCategories } from '../data/skills'
import { achievements } from '../data/achievements'
import { certifications } from '../data/certifications'
import { site } from '../data/site'

export type Tone = 'default' | 'muted' | 'accent' | 'error' | 'success' | 'heading'
export interface Line {
  text: string
  tone?: Tone
}
export type TerminalAction =
  | { type: 'open'; app: AppId; payload?: Payload }
  | { type: 'route'; path: '/recruiter' }
  | { type: 'clear' }
export interface CommandResult {
  lines: Line[]
  action?: TerminalAction
}

const l = (text: string, tone?: Tone): Line => ({ text, tone })

const openTargets: Record<string, AppId | 'recruiter'> = {
  finder: 'finder',
  about: 'about',
  projects: 'projects',
  experience: 'experience',
  tech: 'tech',
  skills: 'tech',
  stack: 'tech',
  achievements: 'achievements',
  awards: 'achievements',
  resume: 'resume',
  cv: 'resume',
  terminal: 'terminal',
  contact: 'contact',
  recruiter: 'recruiter',
}

function findProject(arg: string) {
  const n = Number(arg)
  if (Number.isInteger(n) && n >= 1 && n <= projects.length) return projects[n - 1]
  const q = arg.toLowerCase()
  return projects.find((p) => p.id === q || p.name.toLowerCase().startsWith(q))
}

function pad(s: string, n: number) {
  return s.length >= n ? s + ' ' : s + ' '.repeat(n - s.length)
}

const help: [string, string][] = [
  ['help', 'List commands'],
  ['whoami', 'Who I am, in three lines'],
  ['about', 'A short introduction'],
  ['projects', 'List my projects'],
  ['project <n>', 'Open a project case study'],
  ['experience', 'Internship and program'],
  ['skills', 'Technologies by category'],
  ['education', 'Degree and CGPA'],
  ['achievements', 'Awards, leadership and certifications'],
  ['contact', 'How to reach me'],
  ['resume', 'Open my resume'],
  ['open <app>', 'Open an app, e.g. open finder'],
  ['date', 'Current date and time'],
  ['clear', 'Clear the screen'],
]

export const commandNames = ['help', 'whoami', 'about', 'projects', 'project', 'experience', 'skills', 'education', 'achievements', 'contact', 'resume', 'open', 'date', 'clear', 'ls']

export function formatDate(d: Date) {
  const day = d.toLocaleDateString('en-US', { weekday: 'short' })
  const mon = d.toLocaleDateString('en-US', { month: 'short' })
  const time = d.toLocaleTimeString('en-GB', { hour12: false })
  return `${day} ${mon} ${String(d.getDate()).padStart(2, ' ')} ${time} ${d.getFullYear()}`
}

export function runCommand(input: string, now = new Date()): CommandResult {
  const [raw = '', ...args] = input.trim().split(/\s+/)
  const cmd = raw.toLowerCase()
  if (!cmd) return { lines: [] }

  switch (cmd) {
    case 'help':
      return {
        lines: [
          l('Available commands', 'heading'),
          ...help.map(([c, d]) => l(`  ${pad(c, 14)}${d}`)),
          l(''),
          l('Use the up and down arrows for history and Tab to complete.', 'muted'),
        ],
      }
    case 'whoami':
      return {
        lines: [l(personal.name, 'heading'), l('Computer Science Engineering Student'), l('Software Developer | iOS Developer | Product Builder')],
      }
    case 'about':
      return { lines: [...personal.intro.map((p) => l(p)), l(''), l('Run open about for the full profile.', 'muted')] }
    case 'projects':
      return {
        lines: [
          ...projects.map((p, i) => l(`${i + 1}. ${pad(p.name, 28)}${p.categoryLabel}`, p.flagship ? 'accent' : undefined)),
          l(''),
          l('Run project <number> to open a case study.', 'muted'),
        ],
      }
    case 'project': {
      if (!args[0]) return { lines: [l('Usage: project <number or name>, e.g. project 1', 'error')] }
      const p = findProject(args.join(' '))
      if (!p) return { lines: [l(`No project matches "${args.join(' ')}". Run projects to see the list.`, 'error')] }
      return { lines: [l(`Opening ${p.name}`, 'success')], action: { type: 'open', app: 'project', payload: { projectId: p.id } } }
    }
    case 'experience':
      return {
        lines: experience.flatMap((e) => [
          l(`${e.organization}: ${e.role}`, 'heading'),
          l(`  ${[e.period, e.location].filter(Boolean).join(', ')}`, 'muted'),
        ]),
      }
    case 'skills':
      return {
        lines: techCategories.flatMap((c) => [
          l(c, 'heading'),
          l(`  ${tech.filter((t) => t.categories.includes(c)).map((t) => t.name).join(', ')}`),
        ]),
      }
    case 'education': {
      const e = personal.education
      return { lines: [l(e.institution, 'heading'), l(`${e.degree}, ${e.period}`), l(`CGPA ${e.cgpa} / ${e.cgpaScale}`, 'accent')] }
    }
    case 'achievements':
      return {
        lines: [
          l('Awards and leadership', 'heading'),
          ...achievements.map((a) => l(`  ${a.title}${a.result ? `: ${a.result}` : ''}`)),
          l('Certifications', 'heading'),
          ...certifications.map((c) => l(`  ${c.title}${c.result ? `, ${c.result}` : ''}`)),
        ],
      }
    case 'contact': {
      const c = personal.contact
      const row = (label: string, v: string) => l(`  ${pad(label, 10)}${v || 'not added yet'}`, v ? undefined : 'muted')
      return {
        lines: [row('Email', c.email), row('LinkedIn', c.linkedin), row('GitHub', c.github), row('Location', personal.location), l(''), l('Run open contact to send a message.', 'muted')],
      }
    }
    case 'resume':
      return {
        lines: [l('Opening Resume', 'success'), ...(site.resumePdf ? [] : [l('The PDF has not been added yet; the in-app version is available.', 'muted')])],
        action: { type: 'open', app: 'resume' },
      }
    case 'open': {
      const target = openTargets[(args[0] ?? '').toLowerCase()]
      if (!target) return { lines: [l(`Usage: open <app>. Apps: ${Object.keys(openTargets).filter((k, i, a) => a.indexOf(k) === i).join(', ')}`, 'error')] }
      if (target === 'recruiter') return { lines: [l('Opening Recruiter View', 'success')], action: { type: 'route', path: '/recruiter' } }
      return { lines: [l(`Opening ${args[0].toLowerCase()}`, 'success')], action: { type: 'open', app: target } }
    }
    case 'ls':
      return { lines: [l('About Me   Projects   Experience   Tech Stack   Achievements   Resume   Contact   Terminal')] }
    case 'date':
      return { lines: [l(formatDate(now))] }
    case 'clear':
      return { lines: [], action: { type: 'clear' } }
    default:
      return { lines: [l(`zsh: command not found: ${raw}`, 'error'), l('Type help to see what you can run.', 'muted')] }
  }
}

/** Tab completion for the first word, or for the app name after "open". */
export function complete(input: string): { value: string; options: string[] } {
  const m = input.match(/^(\s*)(\S*)$/)
  if (m) {
    const options = commandNames.filter((c) => c.startsWith(m[2].toLowerCase()))
    return { value: options.length === 1 ? `${options[0]} ` : input, options }
  }
  const o = input.match(/^\s*open\s+(\S*)$/i)
  if (o) {
    const options = Object.keys(openTargets).filter((k) => k.startsWith(o[1].toLowerCase()))
    return { value: options.length === 1 ? `open ${options[0]}` : input, options }
  }
  return { value: input, options: [] }
}
