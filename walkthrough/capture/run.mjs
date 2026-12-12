// Captures the desktop take in parallel slices plus the phone take.
// Every worker replays the same deterministic session; each saves full frames only for its slice.
// usage: node run.mjs <outDir> <totalDesktopFrames> [workers=8]
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const [out, total, workers = '8'] = process.argv.slice(2)
const N = +total, K = +workers
const desk = path.join(out, 'desktop'), phone = path.join(out, 'phone'), walls = path.join(out, 'walls')
for (const d of [desk, phone, walls]) fs.mkdirSync(d, { recursive: true })
const here = import.meta.dirname
const run = (args) => new Promise((resolve, reject) => {
  const p = spawn(process.execPath, args, { cwd: here, stdio: ['ignore', 'pipe', 'inherit'] })
  p.stdout.on('data', (d) => process.stdout.write(`[${path.basename(args[0])} ${args[2] ?? ''}] ${d}`))
  p.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`${args.join(' ')} exited ${code}`))))
})
const deskWall = path.join(walls, 'flow-1600x900@2.png'), phoneWall = path.join(walls, 'flow-390x844@3.png')
await run(['wallpaper.mjs', '../../public/wallpapers/flow.svg', '1600', '900', '2', deskWall])
await run(['wallpaper.mjs', '../../public/wallpapers/flow.svg', '390', '844', '3', phoneWall])

// Skipped frames cost about 0.07 s and captured ones about 1 s under load: size slices so all finish together.
const skip = 0.07, cap = 1
const T = (N * cap + skip * N * (K - 1) / 2) / K // rough per-worker budget
const bounds = [0]
for (let k = 0; k < K - 1; k++) { const s = bounds[k]; bounds.push(Math.min(N, Math.round(s + (T - s * skip) / cap))) }
bounds.push(N)
console.log('slices', bounds.join(' '))
const t0 = Date.now()
// A worker can lose its renderer under memory pressure; it replays from the start, so a retry is exact.
const retry = async (args, tries = 3) => {
  for (let i = 1; ; i++) {
    try { return await run(args) } catch (e) { if (i >= tries) throw e; console.log(`retrying ${args[0]} ${args[2] ?? ''}: ${e.message}`) }
  }
}
await Promise.all(bounds.slice(0, -1).map((s, k) => retry(['desktop.mjs', desk, String(s), String(bounds[k + 1]), deskWall])))
await retry(['phone.mjs', phone, phoneWall]) // after the desktop workers, to keep peak memory down
const missing = []
for (let f = 0; f < N; f++) if (!fs.existsSync(path.join(desk, `${String(f).padStart(5, '0')}.jpg`))) missing.push(f)
// Every worker replays the whole session; inside its own slice the camera and events must match the reference.
// (Cursor positions may differ by a few px; the compositor draws each frame's cursor from its own worker's log.)
const ref = JSON.parse(fs.readFileSync(path.join(desk, 'track.json')))
const drift = bounds.slice(1, -1).filter((s, k) => {
  const t = JSON.parse(fs.readFileSync(path.join(desk, `track-${s}.json`))), e = bounds[k + 2]
  const cam = (x) => JSON.stringify(x.log.slice(s, e).map((l) => l.cam))
  const ev = (x) => JSON.stringify(x.events.filter((v) => v.f >= s && v.f < e).map((v) => [v.f, v.type]))
  return cam(t) !== cam(ref) || ev(t) !== ev(ref)
})
console.log(`done in ${((Date.now() - t0) / 60000).toFixed(1)} min, missing desktop frames: ${missing.length}, workers out of step: ${drift.length ? drift.join(' ') : 'none'}`)
if (missing.length || drift.length) process.exit(1)
