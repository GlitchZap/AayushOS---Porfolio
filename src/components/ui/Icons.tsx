import {
  Activity,
  Box,
  BriefcaseBusiness,
  Cloud,
  Cpu,
  Database,
  FileText,
  FolderOpen,
  HeartPulse,
  IdCard,
  Info,
  Keyboard,
  Layers,
  Layout,
  LayoutGrid,
  Lightbulb,
  Brain,
  Sparkles,
  FileSearch,
  TestTube,
  Network,
  PenTool,
  Repeat,
  Send,
  Server,
  Smartphone,
  Trophy,
  Workflow,
  Zap,
  Users,
  Puzzle,
  MessageSquare,
  Handshake,
  type LucideIcon,
} from 'lucide-react'
import {
  siApple,
  siC,
  siCplusplus,
  siCss,
  siDocker,
  siEspressif,
  siFastapi,
  siFigma,
  siFirebase,
  siFlask,
  siGit,
  siGithub,
  siGoogle,
  siGooglegemini,
  siHtml5,
  siJavascript,
  siJenkins,
  siJira,
  siMysql,
  siNotion,
  siOpenjdk,
  siPostgresql,
  siPython,
  siRaspberrypi,
  siReact,
  siSupabase,
  siSwift,
  siXcode,
  siClaudecode,
  siTypescript,
  siGnubash,
  siTailwindcss,
  siScikitlearn,
  siTensorflow,
  siPandas,
  siNumpy,
  siOllama,
  siKubernetes,
  siLinux,
  siPytest,
} from 'simple-icons'
import type { AppId } from '../../os/apps'
import { personal } from '../../data/personal'
import type { Project } from '../../data/types'

/* ---------- Application icons: one rounded-square system, one glyph each ---------- */

type IconKey = AppId | 'recruiter'
const appStyles: Record<Exclude<IconKey, 'about'>, { bg: string; glyph: LucideIcon | 'terminal'; ink?: string }> = {
  finder: { bg: 'linear-gradient(180deg,#6cbcff,#1d68dc)', glyph: FolderOpen },
  projects: { bg: 'linear-gradient(180deg,#ff8f7a,#d9453b)', glyph: LayoutGrid },
  project: { bg: 'linear-gradient(180deg,#ff8f7a,#d9453b)', glyph: Layers },
  experience: { bg: 'linear-gradient(180deg,#46d8c6,#0e8a84)', glyph: BriefcaseBusiness },
  tech: { bg: 'linear-gradient(180deg,#6b7384,#2a2f3a)', glyph: Cpu },
  achievements: { bg: 'linear-gradient(180deg,#ffd774,#d4920f)', glyph: Trophy },
  resume: { bg: 'linear-gradient(180deg,#ffffff,#dfe3ea)', glyph: FileText, ink: '#3b4250' },
  terminal: { bg: 'linear-gradient(180deg,#3a404b,#101318)', glyph: 'terminal' },
  contact: { bg: 'linear-gradient(180deg,#63da86,#1b9e48)', glyph: Send },
  shortcuts: { bg: 'linear-gradient(180deg,#8d97a8,#4a5263)', glyph: Keyboard },
  aboutmac: { bg: 'linear-gradient(180deg,#5d9bff,#1c4fb8)', glyph: Info },
  recruiter: { bg: 'linear-gradient(180deg,#3c5f95,#14223e)', glyph: IdCard },
}

/** Sizes in px, or fluid (fills its parent) for the magnifying dock. */
export function AppIcon({ app, size = 48, fluid = false, className = '' }: { app: IconKey; size?: number; fluid?: boolean; className?: string }) {
  const dim = fluid ? '100%' : size
  const frame = {
    width: dim,
    height: dim,
    borderRadius: '22.5%',
    containerType: 'size' as const,
    boxShadow: 'inset 0 0.5px 0 rgb(255 255 255 / 0.45), 0 0 0 0.5px rgb(0 0 0 / 0.25), 0 2px 6px rgb(0 0 0 / 0.28)',
  }
  if (app === 'about') {
    return (
      <span className={`relative inline-block shrink-0 overflow-hidden bg-[#3f7fd3] ${className}`} style={frame} aria-hidden>
        <img src={personal.photo.tiny} alt="" className="h-full w-full object-cover" draggable={false} />
      </span>
    )
  }
  const s = appStyles[app]
  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center ${className}`}
      style={{ ...frame, background: s.bg, color: s.ink ?? '#fff' }}
      aria-hidden
    >
      {s.glyph === 'terminal' ? (
        <span className="font-mono leading-none font-semibold text-[#e8edf5]" style={{ fontSize: '30cqw' }}>
          &gt;_
        </span>
      ) : (
        <s.glyph size="50%" strokeWidth={1.9} />
      )}
    </span>
  )
}

/* ---------- Project icons: monogram tiles until a real icon is supplied ---------- */

const projectTints: Record<string, [string, string, string]> = {
  parentbud: ['#ffb08a', '#ec6f63', 'PB'],
  vibeout: ['#5ee0b5', '#11977a', 'VO'],
  'mega-marine': ['#5ab8ff', '#1662c6', 'MM'],
  onboardx: ['#a3b3c8', '#4a586c', 'OX'],
  forgeai: ['#ff8a7a', '#c7354f', 'FA'],
  'local-biz-sales-agent': ['#ffd36b', '#c98400', 'LB'],
  neurosense: ['#7cc4ff', '#2a5fb8', 'NS'],
}

export function projectTint(id: string) {
  return projectTints[id] ?? ['#8d97a8', '#4a5263', '?']
}

export function ProjectIcon({ project, size = 56 }: { project: Project; size?: number }) {
  const [a, b, mono] = projectTint(project.id)
  const style = {
    width: size,
    height: size,
    borderRadius: size * 0.225,
    boxShadow: 'inset 0 0.5px 0 rgb(255 255 255 / 0.45), 0 0 0 0.5px rgb(0 0 0 / 0.2), 0 2px 8px rgb(0 0 0 / 0.25)',
  }
  if (project.icon) return <img src={project.icon} alt={`${project.name} app icon`} width={size} height={size} style={style} className="shrink-0 object-cover" />
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center font-semibold text-white"
      style={{ ...style, background: `linear-gradient(160deg,${a},${b})`, fontSize: size * 0.32, letterSpacing: '-0.02em' }}
      aria-hidden
    >
      {mono}
    </span>
  )
}

/* ---------- Desktop item icons (folder, document) ---------- */

export function FolderIcon({ size = 56 }: { size?: number }) {
  return (
    <svg width={size} height={size * 0.82} viewBox="0 0 64 52" aria-hidden>
      <defs>
        <linearGradient id="fb" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7cc2ff" />
          <stop offset="1" stopColor="#3b8ff0" />
        </linearGradient>
        <linearGradient id="ff" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9fd3ff" />
          <stop offset="1" stopColor="#5aa7f6" />
        </linearGradient>
      </defs>
      <path d="M4 8a4 4 0 0 1 4-4h14.5a4 4 0 0 1 3 1.4L28.6 9H56a4 4 0 0 1 4 4v31a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="url(#fb)" />
      <path d="M4 17a4 4 0 0 1 4-4h48a4 4 0 0 1 4 4v27a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4Z" fill="url(#ff)" />
      <path d="M4.5 17.5a4 4 0 0 1 3.5-4h48a4 4 0 0 1 3.5 4" stroke="#d7ecff" strokeOpacity=".7" fill="none" />
    </svg>
  )
}

export function DocumentIcon({ size = 56, label = 'PDF' }: { size?: number; label?: string }) {
  return (
    <svg width={size * 0.78} height={size} viewBox="0 0 44 56" aria-hidden>
      <path d="M4 4a3 3 0 0 1 3-3h22l12 12v39a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z" fill="#fbfcfe" stroke="#c9d0db" />
      <path d="M29 1v9a3 3 0 0 0 3 3h9" fill="#e6eaf0" stroke="#c9d0db" />
      <g stroke="#c3cad6" strokeWidth="1.6" strokeLinecap="round">
        <path d="M10 22h20M10 27h24M10 32h18M10 37h22" />
      </g>
      <rect x="9" y="42" width="20" height="9" rx="2" fill="#d9453b" />
      <text x="19" y="49" textAnchor="middle" fontSize="6.5" fontWeight="700" fill="#fff" fontFamily="system-ui, sans-serif">
        {label}
      </text>
    </svg>
  )
}

/* ---------- Technology icons: official marks where available, monochrome ---------- */

const brand: Record<string, { path: string; title: string }> = {
  siApple, siC, siCplusplus, siCss, siDocker, siEspressif, siFastapi, siFigma, siFirebase, siFlask, siGit, siGithub,
  siGoogle, siGooglegemini, siHtml5, siJavascript, siJenkins, siJira, siMysql, siNotion, siOpenjdk, siPostgresql,
  siPython, siRaspberrypi, siReact, siSupabase, siSwift, siXcode, siTypescript, siGnubash, siTailwindcss, siScikitlearn,
  siTensorflow, siPandas, siNumpy, siOllama, siClaudecode, siKubernetes, siLinux, siPytest,
}
const fallback: Record<string, LucideIcon> = {
  database: Database, network: Network, smartphone: Smartphone, layers: Layers, layout: Layout, cloud: Cloud,
  server: Server, box: Box, zap: Zap, activity: Activity, workflow: Workflow, repeat: Repeat, 'heart-pulse': HeartPulse,
  'pen-tool': PenTool, lightbulb: Lightbulb, brain: Brain, sparkles: Sparkles, 'file-search': FileSearch, cpu: Cpu,
  'test-tube': TestTube, users: Users, puzzle: Puzzle, 'message-square': MessageSquare, handshake: Handshake,
}

export function TechIcon({ icon, size = 20, className = '' }: { icon: string; size?: number; className?: string }) {
  const b = brand[icon]
  if (b) {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
        <path d={b.path} />
      </svg>
    )
  }
  const L = fallback[icon] ?? Box
  return <L size={size} strokeWidth={1.7} className={className} aria-hidden />
}

export function GithubMark({ size = 16 }: { size?: number }) {
  return <TechIcon icon="siGithub" size={size} />
}

export function LinkedinMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.8 0 0 .77 0 1.73v20.54C0 23.23.8 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z" />
    </svg>
  )
}
