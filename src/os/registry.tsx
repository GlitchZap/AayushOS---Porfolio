import { lazy, type ComponentType, type LazyExoticComponent } from 'react'
import type { AppId, Payload } from './apps'

export interface AppProps {
  payload: Payload
  /** Changes on every open() call, so an open app can react to a new payload. */
  nonce: number
}

// Each app is its own chunk and loads the first time it opens.
export const appComponents: Record<AppId, LazyExoticComponent<ComponentType<AppProps>>> = {
  finder: lazy(() => import('../components/applications/Finder')),
  about: lazy(() => import('../components/applications/AboutMe')),
  projects: lazy(() => import('../components/applications/Projects')),
  project: lazy(() => import('../components/applications/ProjectDetails')),
  experience: lazy(() => import('../components/applications/Experience')),
  tech: lazy(() => import('../components/applications/TechStack')),
  achievements: lazy(() => import('../components/applications/Achievements')),
  resume: lazy(() => import('../components/applications/Resume')),
  terminal: lazy(() => import('../components/applications/Terminal')),
  contact: lazy(() => import('../components/applications/Contact')),
  shortcuts: lazy(() => import('../components/applications/Shortcuts')),
  aboutmac: lazy(() => import('../components/applications/AboutThisMac')),
}
