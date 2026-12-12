import { describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { runCommand, complete } from './terminal'
import { search } from './search'
import { projects } from '../data/projects'
import { experience } from '../data/experience'
import { tech } from '../data/skills'
import { genieFrame } from './genie'

function filesUnder(dir: string): string[] {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? filesUnder(p) : [p]
  })
}

describe('terminal', () => {
  it('runs known commands and opens apps', () => {
    expect(runCommand('whoami').lines[0].text).toBe('Aayush Kumar')
    expect(runCommand('projects').lines.length).toBeGreaterThanOrEqual(projects.length)
    expect(runCommand('project 1').action).toEqual({ type: 'open', app: 'project', payload: { projectId: 'parentbud' } })
    expect(runCommand('PROJECT vibe').action).toEqual({ type: 'open', app: 'project', payload: { projectId: 'vibeout' } })
    expect(runCommand('open recruiter').action).toEqual({ type: 'route', path: '/recruiter' })
    expect(runCommand('clear').action).toEqual({ type: 'clear' })
    expect(runCommand('  ').lines).toEqual([])
  })
  it('reports unknown commands kindly', () => {
    const r = runCommand('rm -rf /')
    expect(r.lines[0].tone).toBe('error')
    expect(r.action).toBeUndefined()
    expect(runCommand('project 99').lines[0].tone).toBe('error')
  })
  it('completes commands and open targets', () => {
    expect(complete('wh').value).toBe('whoami ')
    expect(complete('open fin').value).toBe('open finder')
    expect(complete('pro').options).toEqual(['projects', 'project'])
  })
})

describe('search', () => {
  it('finds the flagship, skills and experience', () => {
    expect(search('parent').some((r) => r.id === 'project:parentbud')).toBe(true)
    expect(search('swift').some((r) => r.id === 'tech:swift')).toBe(true)
    expect(search('infosys intern').some((r) => r.id === 'experience:infosys')).toBe(true)
    expect(search('zzzz')).toEqual([])
  })
})

describe('content integrity', () => {
  it('keeps the internship and the program separate', () => {
    expect(experience.map((e) => e.id)).toEqual(['infosys', 'apple-program', 'navdeep'])
  })
  it('only references known technologies', () => {
    const ids = new Set(tech.map((t) => t.id))
    for (const p of projects) for (const t of p.tech) expect(ids.has(t), `${p.id}: ${t}`).toBe(true)
    for (const e of experience) for (const t of e.tech) expect(ids.has(t), `${e.id}: ${t}`).toBe(true)
  })
  it('has no em dashes anywhere in the source or public files', () => {
    const files = [...filesUnder('src'), ...filesUnder('public'), 'index.html'].filter((f) => /\.(tsx?|css|html|svg|txt|json|md)$/.test(f))
    const offenders = files.filter((f) => readFileSync(f, 'utf8').includes('\u2014'))
    expect(offenders).toEqual([])
  })
})

describe('genie', () => {
  const win = { x: 100, y: 100, w: 600, h: 400 }
  const icon = { left: 900, top: 900, width: 50, height: 50 }
  it('is the untouched window at the start', () => {
    const f = genieFrame(0, win, icon)
    expect(f.y).toBe(100)
    expect(f.scaleY).toBe(1)
    expect(f.clip.startsWith('polygon(0.0px 0.00%')).toBe(true)
    expect(f.clip).toContain('600.0px 100.00%')
  })
  it('ends squeezed into the icon', () => {
    const f = genieFrame(1, win, icon)
    expect(f.y).toBe(900)
    expect(f.scaleY).toBeCloseTo(25 / 400)
    // Bottom row sits within the icon: x from 805 to 845 in window coordinates.
    expect(f.clip).toContain('805.0px 100.00%')
    expect(f.clip).toContain('845.0px 100.00%')
  })
})
