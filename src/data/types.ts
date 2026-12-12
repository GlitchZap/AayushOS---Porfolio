// Shared content types. Every surface (desktop apps, Finder, Recruiter View,
// Spotlight, Terminal, mobile) reads from the data files typed here.

export type ProjectCategory = 'ios' | 'web' | 'ai' | 'iot'

export interface Screenshot {
  /** Path under /public. Leave empty to show a labelled placeholder frame. */
  src: string
  caption: string
  /** Where the real file should go, shown on the placeholder. */
  replaceWith: string
  /** 'photo' drops the browser chrome for hardware and camera shots. */
  kind?: 'photo'
  /** The image already includes its own device frame. */
  framed?: boolean
}

export interface Project {
  id: string
  name: string
  categoryLabel: string
  categories: ProjectCategory[]
  featured: boolean
  flagship?: boolean
  summary: string
  /** Only statuses the owner has confirmed. */
  status?: string
  tech: string[]
  overview: string
  problem?: string
  solution?: string
  vision?: string
  role?: string
  contributions: string[]
  /** Shown as a visible placeholder until the owner writes it. */
  contributionsTodo?: string
  features: { title: string; body?: string }[]
  hardware?: { name: string; detail: string }[]
  architecture?: { nodes: { label: string; detail: string }[]; note?: string; shape?: 'chain' | 'hub' }
  screenshots: Screenshot[]
  /** Mobile captures of the project's own website. */
  siteShots?: Screenshot[]
  screenshotKind: 'phone' | 'browser' | 'diagram'
  challenges: string[]
  learnings: string[]
  links: {
    /** Empty until the owner adds the real repository. */
    github: string
    live?: string
    /** Button text for the live link. Defaults to 'Visit live site'. */
    liveLabel?: string
    appStore?: string
  }
  context?: string
  /** Path under /public to the real app icon. Empty shows a monogram tile. */
  icon?: string
}

export interface Experience {
  id: string
  organization: string
  role: string
  kind: 'Internship' | 'Program'
  location?: string
  period: string
  summary: string
  selection?: string
  selectionStages?: string[]
  points: string[]
  tech: string[]
  /** Path under /public for an organisation logo. Empty shows a monogram. */
  logo: string
  monogram: string
}

export type TechCategory =
  | 'Languages'
  | 'Frontend'
  | 'Backend'
  | 'iOS'
  | 'Databases'
  | 'AI and ML'
  | 'Cloud and DevOps'
  | 'Embedded and IoT'
  | 'Tools and Testing'
  | 'Soft Skills and Others'

export interface Tech {
  id: string
  name: string
  categories: TechCategory[]
  /** What the technology is, in one plain sentence. */
  description: string
  /** simple-icons export name (si*) or a lucide fallback key. */
  icon: string
}

export interface Achievement {
  id: string
  title: string
  organization: string
  category: 'Hackathon' | 'Award' | 'Leadership' | 'Certification' | 'Virtual internship'
  description: string
  /** Only fill with a verified year. Hidden when empty. */
  year: string
  /** Path under /public. Empty shows a placeholder where hasCertificate is true. */
  certificateImage: string
  hasCertificate: boolean
  result?: string
}
