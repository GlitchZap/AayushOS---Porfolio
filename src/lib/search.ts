import { apps, type AppId, type Payload } from '../os/apps'
import { projects } from '../data/projects'
import { experience } from '../data/experience'
import { tech } from '../data/skills'
import { achievements } from '../data/achievements'
import { certifications } from '../data/certifications'
import { personal } from '../data/personal'

export type ResultKind = 'Applications' | 'Projects' | 'Experience' | 'Skills' | 'Achievements' | 'Certifications'

export interface SearchEntry {
  id: string
  kind: ResultKind
  title: string
  subtitle: string
  keywords: string
  target: { app: AppId; payload?: Payload } | { route: '/recruiter' }
}

const kindOrder: ResultKind[] = ['Applications', 'Projects', 'Experience', 'Skills', 'Achievements', 'Certifications']

export const searchIndex: SearchEntry[] = [
  ...Object.values(apps)
    .filter((a) => a.id !== 'project')
    .map<SearchEntry>((a) => ({
      id: `app:${a.id}`,
      kind: 'Applications',
      title: a.title,
      subtitle: a.blurb,
      keywords: a.keywords,
      target: { app: a.id },
    })),
  {
    id: 'route:recruiter',
    kind: 'Applications',
    title: 'Recruiter View',
    subtitle: 'The whole profile on one page',
    keywords: 'hire overview summary resume quick',
    target: { route: '/recruiter' },
  },
  ...projects.map<SearchEntry>((p) => ({
    id: `project:${p.id}`,
    kind: 'Projects',
    title: p.name,
    subtitle: p.categoryLabel,
    keywords: [p.summary, p.tech.join(' '), p.features.map((f) => f.title).join(' '), p.context ?? ''].join(' '),
    target: { app: 'project', payload: { projectId: p.id } },
  })),
  ...experience.map<SearchEntry>((e) => ({
    id: `experience:${e.id}`,
    kind: 'Experience',
    title: `${e.role}, ${e.organization}`,
    subtitle: e.period,
    keywords: [e.summary, e.points.join(' '), e.tech.join(' '), e.location ?? ''].join(' '),
    target: { app: 'experience', payload: { focus: e.id } },
  })),
  {
    id: 'experience:education',
    kind: 'Experience',
    title: `${personal.education.degree}`,
    subtitle: `${personal.education.institution}, CGPA ${personal.education.cgpa}`,
    keywords: 'education srm srmist university college degree btech cgpa',
    target: { app: 'about' },
  },
  ...tech
    .filter((t) => t.categories.length)
    .map<SearchEntry>((t) => ({
      id: `tech:${t.id}`,
      kind: 'Skills',
      title: t.name,
      subtitle: t.categories.join(', '),
      keywords: t.description,
      target: { app: 'tech', payload: { techId: t.id } },
    })),
  ...achievements.map<SearchEntry>((a) => ({
    id: `achievement:${a.id}`,
    kind: 'Achievements',
    title: a.title,
    subtitle: [a.result, a.organization].filter(Boolean).join(', '),
    keywords: a.description,
    target: { app: 'achievements', payload: { focus: a.id } },
  })),
  ...certifications.map<SearchEntry>((c) => ({
    id: `cert:${c.id}`,
    kind: 'Certifications',
    title: c.title,
    subtitle: c.organization,
    keywords: `${c.description} certificate certification`,
    target: { app: 'achievements', payload: { focus: c.id } },
  })),
]

function score(entry: SearchEntry, q: string) {
  const title = entry.title.toLowerCase()
  if (title === q) return 100
  if (title.startsWith(q)) return 80
  if (title.split(/[\s,/×-]+/).some((w) => w.startsWith(q))) return 60
  if (title.includes(q)) return 45
  if (entry.subtitle.toLowerCase().includes(q)) return 25
  if (entry.keywords.toLowerCase().includes(q)) return 15
  return 0
}

/** Ranked results, grouped in a stable kind order. Multi-word queries must match every word. */
export function search(query: string, limit = 14): SearchEntry[] {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const scored = searchIndex
    .map((e) => {
      const parts = words.map((w) => score(e, w))
      return { e, s: parts.includes(0) ? 0 : parts.reduce<number>((a, b) => a + b, 0) }
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
  return scored
    .sort((a, b) => kindOrder.indexOf(a.e.kind) - kindOrder.indexOf(b.e.kind) || b.s - a.s)
    .map((x) => x.e)
}

export const suggestions = ['ParentBud', 'Infosys', 'Swift', 'AWS', 'Resume', 'Hackathon']
