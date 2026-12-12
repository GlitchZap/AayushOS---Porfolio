import { projects } from '../data/projects'
import { experience } from '../data/experience'
import { certifications } from '../data/certifications'

/** Where a technology shows up across projects, experience and certifications. */
export function usageFor(techId: string) {
  return {
    projects: projects.filter((p) => p.tech.includes(techId)),
    experience: experience.filter((e) => e.tech.includes(techId)),
    certifications: certifications.filter((c) => c.relatedTech.includes(techId)),
  }
}

export function usageSummary(techId: string) {
  const u = usageFor(techId)
  const parts = [
    ...u.projects.map((p) => p.name),
    ...u.experience.map((e) => (e.kind === 'Internship' ? `${e.organization} internship` : `${e.organization} program`)),
    ...u.certifications.map((c) => c.title),
  ]
  return parts.length ? `Used in ${parts.join(', ')}` : ''
}
