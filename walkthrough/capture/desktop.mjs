// The desktop take: one continuous, real session in Aayush OS at 1600x900 CSS px, captured at 2x.
// usage: node desktop.mjs <outDir> [fromFrame] [toFrame] [wallpaperPng]
import fs from 'node:fs'
import { launch } from './engine.mjs'

const [out, from = '0', to = 'Infinity', wallpaper] = process.argv.slice(2)
const S = await launch({
  url: process.env.SITE || 'http://localhost:4173/',
  width: 1600, height: 900, dpr: 2, out, gpu: false,
  range: [+from, +to],
  // The blurred SVG wallpaper is re-rasterised every frame in software rendering; serving the
  // identical image pre-rendered at device resolution makes capture about 2x faster.
  intercept: wallpaper ? { pattern: '*flow.svg', body: fs.readFileSync(wallpaper), type: 'image/png' } : null,
})
const { ease } = S
const W = (title) => `section[aria-label="${title} window"]`
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1])
/** Move the cursor like a person: time grows with distance, a slight arc, then a short settle. */
async function go(xy, { settle = 0.18, arc = 0.1, speed = 1 } = {}) {
  const d = (0.32 + dist(S.cursor.value, xy) / 1500) / speed
  S.moveTo(xy, d, { arc })
  await S.wait(d + settle)
}
const inset = (r, p) => ({ x: r.x + p, y: r.y + p, w: r.w - 2 * p, h: r.h - 2 * p })
/** scrollTop that brings a heading inside a scroller to `pad` px below its top edge. */
async function headingTop(scrollSel, text, pad = 16) {
  return S.evaluate(`(() => { const sc = document.querySelector(${JSON.stringify(scrollSel)}); const h = [...sc.querySelectorAll('h2,h3')].find((n) => n.innerText.trim() === ${JSON.stringify(text)}); if (!h) return null
    return Math.max(0, Math.min(sc.scrollHeight - sc.clientHeight, sc.scrollTop + h.getBoundingClientRect().top - sc.getBoundingClientRect().top - ${pad})) })()`)
}

// ---------- Scene 1: cold open. The site boots inside a floating display, then the camera pushes in.
S.cursor.value = [1240, 760]
S.cam.value = [800, 450, 0.6]
S.event('cursorHide')
await S.wait(2.3) // boot screen: logo, progress bar, fade to the desktop
S.event('whoosh', { len: 2.6 })
S.camTo(800, 450, 1, 3.2, ease.camera)
await S.wait(3.3)

// ---------- Scene 2: the desktop and its welcome widget.
const welcome = await S.rect('aside section:first-of-type')
S.camFrame(welcome, 1.5, { margin: 1.12, maxZ: 1.75, dx: 40 })
S.event('cursorShow')
S.moveTo([420, 300], 1.6, { arc: 0.08 })
await S.wait(0.6)
S.caption('Aayush OS', 'Aayush Kumar’s portfolio, built as a desktop in the browser', 3.4)
await S.wait(2.5)
const flagCard = await S.rect('aside section:nth-of-type(2)')
S.camFrame(flagCard, 1.3, { margin: 1.25, maxZ: 1.7, dx: 60 })
await go([300, 640], { settle: 0.1 })
await S.wait(0.8)
S.camTo(800, 470, 1.05, 1.4)
await S.wait(1.0)

// ---------- Scene 3: the dock.
const dockFirst = await S.rect('[data-dock="finder"]')
const dockLast = await S.rect('[data-dock="contact"]')
S.camTo(772, 790, 1.85, 1.3)
await go([dockFirst.x - 30, dockFirst.y + 30], { settle: 0.35 })
S.caption('The dock', 'Icons magnify under the cursor, like macOS', 3.4)
S.moveTo([dockLast.x + dockLast.w + 20, dockLast.y + 26], 2.6, { arc: 0, fn: ease.inOut })
await S.wait(2.7)
const about = S.center(await S.rect('[data-dock="about"]'))
S.moveTo([about[0], about[1] + 4], 1.3, { arc: 0.04 })
await S.wait(1.45)

// ---------- Scene 4: About Me opens as a window.
await S.click()
S.camTo(800, 450, 1, 0.9)
await S.wait(0.9)
const aboutWin = await S.rect(W('About Me'))
S.camFrame(aboutWin, 1.3, { margin: 1.08 })
S.caption('Windows', 'Every section is an app you can open, move and resize', 3.4)
await go([aboutWin.x + aboutWin.w * 0.62, aboutWin.y + aboutWin.h * 0.42], { settle: 0.2 })
await S.wait(1.0)
const bio = await S.rectText(`${W('About Me')} p`, 'Hey, I')
S.camFrame({ x: aboutWin.x + aboutWin.w * 0.36, y: bio.y - 30, w: aboutWin.w * 0.64, h: aboutWin.h * 0.62 }, 1.4, { margin: 1.05, maxZ: 1.9 })
await S.wait(2.2)
const closeAbout = S.center(await S.rect('button[aria-label="Close About Me"]'))
S.camFrame(aboutWin, 1.0, { margin: 1.15 })
await go(closeAbout, { settle: 0.35 })
await S.click()
await S.wait(0.5)

// ---------- Scene 5: Spotlight finds the flagship project.
S.camTo(800, 330, 1.3, 1.0)
await go([1180, 640], { settle: 0.1, arc: 0.06 })
await S.key('k', { mods: 2 })
S.caption('Spotlight', 'Ctrl K searches projects, skills and experience', 3.3)
await S.wait(0.7)
await S.type('parentbud', { cps: 9 })
await S.wait(0.6)
if (process.env.DRY) console.log('options:', await S.evaluate(`[...document.querySelectorAll('[role=option]')].map((e) => e.innerText.replace(/\\s+/g, ' ').slice(0, 60))`))
const result = S.center(await S.rectText('[role="option"]', 'iOS Application / Product'))
await go(result, { settle: 0.35 })
await S.click()
await S.wait(0.5)

// ---------- Scene 6: the ParentBud case study.
if (process.env.DRY) console.log('windows:', await S.evaluate(`[...document.querySelectorAll('section[aria-label$=" window"]')].map((e) => e.getAttribute('aria-label'))`))
const pbWin = await S.rect(W('ParentBud'))
S.camFrame(pbWin, 1.3, { margin: 1.06 })
S.caption('Case studies', 'ParentBud, published on the App Store', 3.4)
const pbScroll = await S.scroller(W('ParentBud'), 'pb')
const badge = await S.rectText(`${W('ParentBud')} a`, 'App Store')
await go([badge.x + badge.w / 2, badge.y + badge.h / 2], { settle: 0.4 })
await S.wait(1.2)
S.moveTo([pbWin.x + pbWin.w - 70, pbWin.y + pbWin.h * 0.55], 0.9)
const screensTop = await headingTop(pbScroll.sel, 'Screens', 10)
await S.scrollTo(pbScroll.sel, screensTop, 2.4)
await S.wait(1.4)
S.camFrame(inset(pbWin, 20), 1.6, { margin: 1.0, maxZ: 1.35, dy: 40 })
await S.wait(2.0)
const siteTop = await headingTop(pbScroll.sel, 'Developer website', 10)
await S.scrollTo(pbScroll.sel, siteTop, 2.2)
await S.wait(2.5)

// ---------- Scene 7: genie minimize into the dock, then restore.
S.camTo(800, 450, 1, 1.2)
const minBtn = S.center(await S.rect('button[aria-label="Minimize ParentBud"]'))
await go(minBtn, { settle: 0.45 })
await S.click()
S.caption('Genie minimize', 'Windows funnel into the dock and back out', 3.4)
S.event('genie')
await S.wait(1.3)
const tile = S.center(await S.rect('[data-dock-min="project"]'))
await go(tile, { settle: 0.35 })
await S.click()
S.event('genie')
await S.wait(1.1)
await S.key('w', { code: 'KeyW', mods: 1 })
await S.wait(0.35)

// ---------- Scene 8: all projects.
const projDock = S.center(await S.rect('[data-dock="projects"]'))
await go(projDock, { settle: 0.25 })
await S.click()
await S.wait(0.8)
const projWin = await S.rect(W('Projects'))
S.camFrame(projWin, 1.2, { margin: 1.06 })
const projScroll = await S.scroller(W('Projects'), 'proj')
const moreTop = await headingTop(projScroll.sel, 'More projects', 12)
if (moreTop != null) await S.scrollTo(projScroll.sel, moreTop, 1.4)
await S.wait(1.5)
for (const name of ['ForgeAI', 'VibeOut']) {
  const card = await S.rectText(`${W('Projects')} button`, name).catch(() => null)
  if (card) await go([card.x + card.w * 0.5, card.y + card.h * 0.45], { settle: 0.75, arc: 0.06 })
}
await S.key('w', { code: 'KeyW', mods: 1 })
await S.wait(0.35)

// ---------- Scene 9: experience timeline.
S.camTo(800, 450, 1, 0.9)
const expDock = S.center(await S.rect('[data-dock="experience"]'))
await go(expDock, { settle: 0.2 })
await S.click()
await S.wait(0.8)
const expWin = await S.rect(W('Experience'))
S.camFrame(expWin, 1.2, { margin: 1.05 })
S.caption('Experience', 'Infosys, the Apple × SRM × Infosys program and Navdeep Shipping', 3.6)
await go([expWin.x + expWin.w * 0.72, expWin.y + expWin.h * 0.5], { settle: 0.2 })
const expScroll = await S.scroller(W('Experience'), 'exp')
await S.wait(0.6)
await S.scrollTo(expScroll.sel, expScroll.scrollHeight - expScroll.clientHeight, 3.0)
await S.wait(3.2)
await S.key('w', { code: 'KeyW', mods: 1 })
await S.wait(0.3)

// ---------- Scene 10: tech stack, filtered by category.
const techDock = S.center(await S.rect('[data-dock="tech"]'))
S.camTo(800, 450, 1, 0.8)
await go(techDock, { settle: 0.2 })
await S.click()
await S.wait(0.8)
const techWin = await S.rect(W('Tech Stack'))
S.camFrame(techWin, 1.2, { margin: 1.05 })
const aiCat = S.center(await S.rectText(`${W('Tech Stack')} nav[aria-label="Categories"] button`, 'AI and ML'))
await go(aiCat, { settle: 0.35 })
await S.click()
S.caption('Tech stack', 'Filter every technology by category', 2.8)
await go([techWin.x + techWin.w * 0.6, techWin.y + techWin.h * 0.45], { settle: 0.3, speed: 0.8 })
await S.wait(1.3)
await S.key('w', { code: 'KeyW', mods: 1 })
await S.wait(0.3)

// ---------- Scene 11: a working terminal.
const termDock = S.center(await S.rect('[data-dock="terminal"]'))
S.camTo(800, 450, 1, 0.8)
await go(termDock, { settle: 0.2 })
await S.click()
await S.wait(0.8)
const termWin = await S.rect(W('Terminal'))
S.camFrame(termWin, 1.1, { margin: 1.12 })
S.moveTo([termWin.x + termWin.w + 60, termWin.y + termWin.h - 20], 0.9)
S.caption('Terminal', 'A working shell with portfolio commands', 3.2)
await S.wait(0.9)
await S.type('whoami', { cps: 8 })
await S.wait(0.25)
await S.key('Enter', { code: 'Enter', keyCode: 13 })
await S.wait(2.1)
await S.key('w', { code: 'KeyW', mods: 1 })
await S.wait(0.3)

// ---------- Scene 12: contact.
const contactDock = S.center(await S.rect('[data-dock="contact"]'))
S.camTo(800, 450, 1, 0.8)
await go(contactDock, { settle: 0.2 })
await S.click()
await S.wait(0.8)
const cWin = await S.rect(W('Contact'))
S.camFrame(cWin, 1.2, { margin: 1.06 })
S.caption('Contact', 'Email, LinkedIn, GitHub and a message form', 3.4)
const emailRow = await S.rectText(`${W('Contact')} a`, '@')
await go([emailRow.x + emailRow.w * 0.55, emailRow.y + emailRow.h / 2], { settle: 0.5 })
const nameField = S.center(await S.rect(`${W('Contact')} input[id$="-name"]`))
await go(nameField, { settle: 0.25 })
await S.click()
await S.wait(0.2)
await S.type('Recruiting team', { cps: 12 })
await S.wait(1.1)

// ---------- Scene 13: pull back to the whole desktop.
S.camTo(800, 450, 1, 1.6)
S.moveTo([1700, 980], 1.6, { arc: 0.05 })
await S.wait(1.0)
S.event('cursorHide')
await S.wait(1.6)

await S.close()
console.log('frames', S.f, 'errors', S.errors.slice(0, 5))
