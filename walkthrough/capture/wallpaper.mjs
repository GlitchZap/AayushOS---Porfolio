// Pre-renders a wallpaper SVG exactly as the page draws it (background-size: cover) at device resolution.
// usage: node wallpaper.mjs <svg> <width> <height> <dpr> <out.png>
import { launch } from './engine.mjs'
import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
const [svg, w, h, dpr, outPng] = process.argv.slice(2)
const html = path.join(process.env.TEMP, `aos-wall-${Date.now()}.html`)
fs.writeFileSync(html, `<!doctype html><body style="margin:0"><div style="position:fixed;inset:0;background:url('${pathToFileURL(path.resolve(svg)).href}') center/cover"></div>`)
const tmp = path.join(process.env.TEMP, `aos-wall-${Date.now()}`)
const S = await launch({ url: pathToFileURL(html).href, width: +w, height: +h, dpr: +dpr, out: tmp, gpu: false })
const r = await S.send('Page.captureScreenshot', { format: 'png' })
fs.writeFileSync(outPng, Buffer.from(r.data, 'base64'))
await S.close()
fs.rmSync(tmp, { recursive: true, force: true }); fs.rmSync(html)
console.log('wrote', outPng)
