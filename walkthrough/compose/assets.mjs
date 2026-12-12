// Renders the overlay artwork as transparent PNGs with Chrome, in the site's own font (Geist).
// usage: node assets.mjs <desktopTrack.json> <outDir>
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const [trackPath, out] = process.argv.slice(2)
fs.mkdirSync(out, { recursive: true })
const root = path.resolve(import.meta.dirname, '../..')
const font = pathToFileURL(path.join(root, 'node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')).href
const logo = pathToFileURL(path.join(root, 'public/favicon.svg')).href
const track = JSON.parse(fs.readFileSync(trackPath, 'utf8'))
const captions = [...track.events.filter((e) => e.type === 'caption'), { type: 'caption', id: 'phone', title: 'On a phone', sub: 'Below 768 px the same site becomes an iOS-style home screen' }]
const layout = {}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const port = 9850 + Math.floor(Math.random() * 100)
const chrome = spawn('C:/Program Files/Google/Chrome/Application/chrome.exe', ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--hide-scrollbars',
  `--user-data-dir=${process.env.TEMP}\\aos-assets-${port}`, '--force-color-profile=srgb', 'about:blank'], { stdio: 'ignore' })
let tabs
for (let i = 0; i < 100 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json() } catch { await sleep(150) } }
const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r))
let id = 0
const pending = new Map()
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m.result); pending.delete(m.id) } })
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
await send('Page.enable')
await send('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } })

const css = `@font-face { font-family: Geist; src: url("${font}") format("woff2"); font-weight: 100 900 }
  * { margin: 0; box-sizing: border-box } body { background: transparent; font-family: Geist, sans-serif; -webkit-font-smoothing: antialiased }`

/** Render `html`, then save each element marked data-shot="name" as name.png at `dpr`. */
async function render(html, w, h, dpr = 1) {
  const file = path.join(process.env.TEMP, `aos-asset-${port}.html`)
  fs.writeFileSync(file, `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}</body></html>`)
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: false })
  await send('Page.navigate', { url: pathToFileURL(file).href })
  await sleep(700)
  const shots = (await send('Runtime.evaluate', { expression: `[...document.querySelectorAll('[data-shot]')].map((e) => { const b = e.getBoundingClientRect(); return [e.dataset.shot, b.x, b.y, b.width, b.height] })`, returnByValue: true })).result.value
  for (const [name, x, y, width, height] of shots) {
    layout[name] = [x, y, width, height]
    const r = await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width, height, scale: 1 } })
    fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(r.data, 'base64'))
  }
}

// Cursor: the macOS arrow, rendered large and scaled down per frame.
await render(`<div data-shot="cursor" style="width:64px;height:88px;padding:6px 0 0 8px">
  <svg width="48" height="72" viewBox="0 0 12 18" style="overflow:visible;filter:drop-shadow(0 0.6px 0.9px rgba(0,0,0,.45))">
    <path d="M1 1 L1 15.2 L4.6 11.9 L7 17.1 L9.3 16.1 L6.9 10.9 L11.6 10.9 Z" fill="#111" stroke="#fff" stroke-width="1.15" stroke-linejoin="round"/>
  </svg></div>`, 200, 200, 4)

// Captions: Liquid Glass chips. The compositor blurs what is behind them.
const chip = (c, i) => `<div data-shot="caption-${i}" style="display:inline-block;padding:18px 26px 19px;border-radius:22px;margin:10px;
  background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.03)) ,rgba(12,16,26,.52);
  box-shadow:inset 0 1px 0 rgba(255,255,255,.28), inset 0 0 0 1px rgba(255,255,255,.10)">
  <div style="font-size:31px;font-weight:620;letter-spacing:-.018em;color:#fff;line-height:1.15">${c.title}</div>
  <div style="font-size:21px;font-weight:450;color:rgba(255,255,255,.80);margin-top:5px;line-height:1.3">${c.sub}</div></div><br>`
await render(captions.map(chip).join(''), 1400, 140 * captions.length + 40)
fs.writeFileSync(path.join(out, 'captions.json'), JSON.stringify(captions.map((c, i) => ({ ...c, png: `caption-${i}.png` }))))

// Phone frame with the screen cut out; screen is 351 x 760 at output scale.
const SW = 351, SH = 760, B = 13
const phoneBox = `position:relative;width:${SW + 2 * B + 4}px;height:${SH + 2 * B + 4}px;padding:2px;margin-bottom:20px`
await render(`<div data-shot="phone-body" style="${phoneBox}">
  <div style="position:absolute;inset:2px;border-radius:64px;background:#0d0e11;box-shadow:inset 0 0 0 1.5px #3a3d44, inset 0 0 0 3px #15161a, inset 0 0 0 4px #000"></div>
  <div style="position:absolute;left:${B + 2}px;top:${B + 2}px;width:${SW}px;height:${SH}px;border-radius:51px;background:#000"></div></div>
  <div data-shot="phone-top" style="${phoneBox}">
  <div style="position:absolute;left:50%;top:${B + 13}px;width:110px;height:32px;margin-left:-55px;border-radius:16px;background:#000"></div>
  <div style="position:absolute;left:${B + 36}px;top:${B + 18}px;font-size:16px;font-weight:600;color:#fff;letter-spacing:-.01em">9:41</div>
  <div style="position:absolute;right:${B + 30}px;top:${B + 21}px;display:flex;gap:6px;align-items:center">
    <svg width="17" height="11" viewBox="0 0 17 11" fill="#fff"><rect x="0" y="7" width="3" height="4" rx="1"/><rect x="4.5" y="5" width="3" height="6" rx="1"/><rect x="9" y="2.5" width="3" height="8.5" rx="1"/><rect x="13.5" y="0" width="3" height="11" rx="1"/></svg>
    <svg width="25" height="12" viewBox="0 0 25 12"><rect x=".5" y=".5" width="21" height="11" rx="3.5" fill="none" stroke="#fff" stroke-opacity=".5"/><rect x="2" y="2" width="16" height="8" rx="2" fill="#fff"/><rect x="23" y="4" width="1.6" height="4" rx=".8" fill="#fff" fill-opacity=".5"/></svg>
  </div></div>
  <div data-shot="phone-mask" style="width:${SW}px;height:${SH}px;border-radius:51px;background:#fff"></div>`, 600, 2600)
fs.writeFileSync(path.join(out, 'phone.json'), JSON.stringify({ screen: [B + 2, B + 2, SW, SH] }))

// End card, in three layers so the compositor can stagger them.
await render(`<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;height:1080px;padding-bottom:30px">
  <img data-shot="end-logo" src="${logo}" width="96" height="96" style="border-radius:22px">
  <div data-shot="end-name" style="font-size:76px;font-weight:680;letter-spacing:-.035em;color:#fff;margin-top:34px;padding:0 20px">Aayush Kumar</div>
  <div data-shot="end-role" style="font-size:30px;font-weight:460;color:rgba(255,255,255,.78);margin-top:10px;padding:0 20px;text-align:center;line-height:1.5">
    Software Engineer and Product Builder<br><span style="color:rgba(255,255,255,.55);font-size:25px">github.com/GlitchZap</span></div></div>`, 1920, 1080)

fs.writeFileSync(path.join(out, 'layout.json'), JSON.stringify(layout))
ws.close(); chrome.kill()
console.log('assets:', fs.readdirSync(out).join(' '))
