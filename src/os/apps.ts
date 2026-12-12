// The application registry: one source for titles, window sizes and dock order.
import { getProject } from '../data/projects'

export type AppId =
  | 'finder'
  | 'about'
  | 'projects'
  | 'project'
  | 'experience'
  | 'tech'
  | 'achievements'
  | 'resume'
  | 'terminal'
  | 'contact'
  | 'shortcuts'
  | 'aboutmac'

export type FinderLocation = 'all' | 'featured' | 'ios' | 'web' | 'ai' | 'iot' | 'applications'

export interface Payload {
  projectId?: string
  techId?: string
  /** Id of an item to scroll to and highlight (experience entry, achievement). */
  focus?: string
  location?: FinderLocation
  view?: 'grid' | 'list'
}

export interface AppMeta {
  id: AppId
  title: string
  /** Default and minimum window sizes in px. */
  size: [number, number]
  min: [number, number]
  inDock: boolean
  /** Short description used by Spotlight and the terminal. */
  blurb: string
  keywords: string
}

export const apps: Record<AppId, AppMeta> = {
  finder: { id: 'finder', title: 'Finder', size: [900, 560], min: [560, 360], inDock: true, blurb: 'Browse projects and apps', keywords: 'files folders explorer browse' },
  about: { id: 'about', title: 'About Me', size: [860, 600], min: [420, 380], inDock: true, blurb: 'Profile, education and timeline', keywords: 'profile bio education cgpa srm timeline' },
  projects: { id: 'projects', title: 'Projects', size: [900, 620], min: [420, 380], inDock: true, blurb: 'Featured work, led by ParentBud', keywords: 'work portfolio showcase case study' },
  project: { id: 'project', title: 'Project', size: [920, 660], min: [420, 380], inDock: false, blurb: 'Project case study', keywords: 'case study' },
  experience: { id: 'experience', title: 'Experience', size: [780, 600], min: [420, 360], inDock: true, blurb: 'Infosys internship and the Apple iOS program', keywords: 'work internship job infosys apple program' },
  tech: { id: 'tech', title: 'Skills', size: [920, 600], min: [460, 380], inDock: true, blurb: 'Technical and soft skills, and where I used them', keywords: 'skills soft leadership technologies languages tools stack' },
  achievements: { id: 'achievements', title: 'Achievements', size: [860, 600], min: [420, 360], inDock: true, blurb: 'Awards, leadership and certifications', keywords: 'awards hackathon certificates certifications' },
  resume: { id: 'resume', title: 'Resume', size: [760, 700], min: [420, 400], inDock: true, blurb: 'Read or download my resume', keywords: 'cv pdf download' },
  terminal: { id: 'terminal', title: 'Terminal', size: [680, 430], min: [380, 240], inDock: true, blurb: 'Explore the portfolio by command', keywords: 'shell command line console' },
  contact: { id: 'contact', title: 'Contact', size: [720, 560], min: [400, 380], inDock: true, blurb: 'Email, LinkedIn, GitHub and a message form', keywords: 'email mail message linkedin github reach' },
  shortcuts: { id: 'shortcuts', title: 'Keyboard Shortcuts', size: [460, 440], min: [360, 320], inDock: false, blurb: 'Every shortcut in Aayush OS', keywords: 'keys keyboard help' },
  aboutmac: { id: 'aboutmac', title: 'About This Mac', size: [420, 460], min: [380, 420], inDock: false, blurb: 'About Aayush OS', keywords: 'system version info' },
}

export const dockOrder: AppId[] = ['finder', 'about', 'projects', 'experience', 'tech', 'achievements', 'resume', 'terminal', 'contact']

export function appTitle(id: AppId, payload: Payload = {}) {
  return id === 'project' ? (getProject(payload.projectId ?? '')?.name ?? 'Project') : apps[id].title
}

/** Reads ?open=app or ?open=project:id so other pages can deep-link into an app. */
export function appFromQuery(search: string): { id: AppId; payload?: Payload } | undefined {
  const v = new URLSearchParams(search).get('open')
  if (!v) return
  const [app, arg] = v.split(':')
  if (app === 'project') return arg && getProject(arg) ? { id: 'project', payload: { projectId: arg } } : undefined
  return app in apps ? { id: app as AppId } : undefined
}
