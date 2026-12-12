// The phone take: the same site below 768 px, as an iPhone (390x844 CSS px at 3x, with safe areas).
// usage: node phone.mjs <outDir> [wallpaperPng]
import fs from 'node:fs'
import { launch } from './engine.mjs'

const [out, wallpaper] = process.argv.slice(2)
const S = await launch({
  url: process.env.SITE || 'http://localhost:4173/', width: 390, height: 844, dpr: 3, mobile: true, out, gpu: false,
  safeArea: { top: 59, topMax: 59, bottom: 34, bottomMax: 34, left: 0, leftMax: 0, right: 0, rightMax: 0 },
  intercept: wallpaper ? { pattern: '*flow.svg', body: fs.readFileSync(wallpaper), type: 'image/png' } : null,
})
const tab = async (label) => S.center(await S.rectText('nav[aria-label="Main"] button', label))

await S.wait(1.4)
const home = await S.scroller('main', 'home').catch(() => null)
if (home) { await S.scrollTo(home.sel, home.scrollHeight - home.clientHeight, 2.2); await S.wait(2.6) }
S.cursor.value = await tab('Projects')
await S.click()
await S.wait(1.3)
const list = await S.scroller('section[aria-label="Projects"]', 'plist').catch(() => null)
if (list) { await S.scrollTo(list.sel, Math.min(520, list.scrollHeight - list.clientHeight), 1.8); await S.wait(2.4) }
S.cursor.value = await tab('Home')
await S.click()
await S.wait(1.4)
await S.close()
console.log('phone frames', S.f, 'errors', S.errors.slice(0, 5))
