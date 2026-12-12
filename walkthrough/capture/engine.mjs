// Frame-accurate capture of a real page through the Chrome DevTools Protocol.
// The page runs on a virtual clock (timers, requestAnimationFrame, performance.now, Date and
// every CSS/Web Animation), advanced exactly 1/60 s per captured frame. Capture speed therefore
// never affects motion: a slow screenshot cannot drop or stretch a frame.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'

const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// Installed before any page script runs.
const VIRTUAL_TIME = `(() => {
  let now = 0
  const epoch = Date.now()
  const RealDate = Date
  function VDate(...a) { return a.length ? new RealDate(...a) : new RealDate(epoch + now) }
  VDate.prototype = RealDate.prototype; VDate.now = () => epoch + now; VDate.parse = RealDate.parse; VDate.UTC = RealDate.UTC
  window.Date = VDate
  performance.now = () => now
  const raf = new Map(); let rafId = 0
  window.requestAnimationFrame = (cb) => { raf.set(++rafId, cb); return rafId }
  window.cancelAnimationFrame = (id) => { raf.delete(id) }
  const timers = new Map(); let tid = 0
  window.setTimeout = (cb, ms = 0, ...args) => { timers.set(++tid, { cb, at: now + Math.max(0, +ms || 0), args }); return tid }
  window.setInterval = (cb, ms = 0, ...args) => { const every = Math.max(1, +ms || 0); timers.set(++tid, { cb, at: now + every, args, every }); return tid }
  window.clearTimeout = window.clearInterval = (id) => { timers.delete(id) }
  const anims = new Map() // Animation -> virtual start
  // Libraries such as motion set animation.startTime from performance.now(), which is virtual here while
  // Chrome's real timeline runs far ahead; left alone those animations are born finished and simply pop.
  // So page-set times are taken as virtual times and the animation is held paused on the virtual clock.
  // shortcut: a page-initiated pause() is not honoured (the clock keeps advancing it); fine for UI transitions.
  const AP = Animation.prototype
  const nativeStart = Object.getOwnPropertyDescriptor(AP, 'startTime')
  const nativeCurrent = Object.getOwnPropertyDescriptor(AP, 'currentTime')
  const nativePlay = AP.play
  const rate = (a) => a.playbackRate || 1
  const hold = (a, start) => {
    anims.set(a, start)
    if (a.playState !== 'paused') a.pause()
    nativeCurrent.set.call(a, Math.max(0, (now - start) * rate(a)))
  }
  Object.defineProperty(AP, 'startTime', {
    configurable: true,
    get() { return anims.has(this) ? anims.get(this) : nativeStart.get.call(this) },
    set(v) { if (v == null) { anims.delete(this); nativeStart.set.call(this, v) } else hold(this, v) },
  })
  Object.defineProperty(AP, 'currentTime', {
    configurable: true,
    get() { return nativeCurrent.get.call(this) },
    set(v) { if (v != null && anims.has(this)) anims.set(this, now - v / rate(this)); nativeCurrent.set.call(this, v) },
  })
  AP.play = function () {
    if (anims.has(this)) return hold(this, now - (nativeCurrent.get.call(this) || 0) / rate(this))
    return nativePlay.call(this)
  }
  const adopt = () => {
    for (const a of document.getAnimations()) {
      if (anims.has(a) || a.playState === 'finished' || a.playState === 'idle') continue
      anims.set(a, now); a.pause(); a.currentTime = 0
    }
  }
  const sync = () => {
    for (const [a, start] of anims) {
      if (a.playState === 'idle') { anims.delete(a); continue }
      const t = (now - start) * (a.playbackRate || 1)
      const end = a.effect ? a.effect.getComputedTiming().endTime : Infinity
      if (t >= end) { anims.delete(a); try { a.finish() } catch {} }
      else { if (a.playState !== 'paused') a.pause(); a.currentTime = t }
    }
  }
  window.__vt = {
    now: () => now,
    advance(dt) {
      adopt()
      const target = now + dt
      for (;;) {
        let next = null
        for (const e of timers) if (e[1].at <= target && (!next || e[1].at < next[1].at)) next = e
        if (!next) break
        const [id, t] = next
        now = Math.max(now, t.at)
        if (t.every) t.at += t.every; else timers.delete(id)
        try { typeof t.cb === 'function' ? t.cb(...t.args) : (0, eval)(t.cb) } catch (e) { console.error(e) }
      }
      now = target
      const q = [...raf.values()]; raf.clear()
      for (const cb of q) { try { cb(now) } catch (e) { console.error(e) } }
      adopt(); sync()
      return now
    },
  }
})()`

const ease = {
  linear: (t) => t,
  inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), // cubic
  out: (t) => 1 - Math.pow(1 - t, 3),
  in: (t) => t * t * t,
  // Smooth start and a long, soft landing: the camera move used for most shots.
  camera: (t) => (t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2) * 0.35 + (1 - Math.pow(1 - t, 4)) * 0.65,
}

class Track {
  constructor(value) { this.value = [...value]; this.tween = null }
  /** Tween to `to` over `frames`, starting at frame `f0`. `arc` bows the path sideways (cursor). */
  set(to, frames, f0, fn = ease.inOut, arc = 0) { this.tween = { from: [...this.value], to: [...to], f0, frames: Math.max(1, frames), fn, arc } }
  at(f) {
    const tw = this.tween
    if (!tw) return this.value
    const t = Math.min(1, (f - tw.f0) / tw.frames)
    const k = tw.fn(t)
    const v = tw.from.map((a, i) => a + (tw.to[i] - a) * k)
    if (tw.arc && v.length >= 2) {
      const dx = tw.to[0] - tw.from[0], dy = tw.to[1] - tw.from[1]
      const len = Math.hypot(dx, dy) || 1
      const bow = Math.sin(Math.PI * k) * tw.arc * Math.min(len, 600)
      v[0] += (-dy / len) * bow; v[1] += (dx / len) * bow
    }
    this.value = v
    if (t >= 1) this.tween = null
    return v
  }
}

export async function launch({ url, width, height, dpr, mobile = false, out, fps = 60, quality = 94, gpu = true, setup = '', intercept = null, range = [0, Infinity], safeArea = null }) {
  fs.mkdirSync(out, { recursive: true })
  const port = 9400 + Math.floor(Math.random() * 400)
  const profile = path.join(process.env.TEMP, `aos-cap-${port}`)
  const args = ['--headless=new', `--remote-debugging-port=${port}`, '--hide-scrollbars', '--mute-audio', '--no-first-run', '--no-default-browser-check',
    `--user-data-dir=${profile}`, `--window-size=${width},${height}`, '--force-color-profile=srgb', '--font-render-hinting=none', 'about:blank']
  if (gpu) args.unshift('--use-angle=d3d11', '--enable-gpu-rasterization', '--ignore-gpu-blocklist')
  else args.unshift('--disable-gpu')
  const chrome = spawn(CHROME, args, { stdio: 'ignore' })
  let tabs
  for (let i = 0; i < 100 && !tabs; i++) { try { tabs = await (await fetch(`http://127.0.0.1:${port}/json`)).json() } catch { await sleep(150) } }
  const ws = new WebSocket(tabs.find((t) => t.type === 'page').webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener('open', r))
  let id = 0
  const pending = new Map()
  const errors = []
  let crashed = false
  ws.addEventListener('message', (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
    else if (m.method === 'Inspector.targetCrashed') { crashed = true; errors.push('renderer crashed') }
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text)
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map((a) => a.value ?? a.description).join(' '))
  })
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id
    pending.set(i, (m) => (m.error ? reject(new Error(`${method}: ${m.error.message}`)) : resolve(m.result)))
    ws.send(JSON.stringify({ id: i, method, params }))
  })
  const evaluate = async (expression) => {
    if (crashed) throw new Error('renderer crashed (likely out of memory); rerun this worker')
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
    return r.result.value
  }

  await send('Runtime.enable')
  await send('Inspector.enable')
  await send('Page.enable')
  await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: dpr, mobile })
  if (mobile) {
    await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
    await send('Emulation.setUserAgentOverride', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1' })
  }
  if (safeArea) await send('Emulation.setSafeAreaInsetsOverride', { insets: safeArea }).catch((e) => console.log('safe area override unavailable:', e.message))
  await send('Page.addScriptToEvaluateOnNewDocument', { source: VIRTUAL_TIME })
  if (setup) await send('Page.addScriptToEvaluateOnNewDocument', { source: setup })
  // Optional: answer one request with local bytes (used to serve a pre-rasterised wallpaper).
  if (intercept) {
    await send('Fetch.enable', { patterns: [{ urlPattern: intercept.pattern }] })
    ws.addEventListener('message', (e) => {
      const m = JSON.parse(e.data)
      if (m.method !== 'Fetch.requestPaused') return
      send('Fetch.fulfillRequest', { requestId: m.params.requestId, responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: intercept.type }, { name: 'Cache-Control', value: 'max-age=3600' }],
        body: intercept.body.toString('base64') }).catch(() => {})
    })
  }
  await send('Page.navigate', { url })
  // Real time for the network, fonts and images; the page clock stays at 0 meanwhile.
  for (let i = 0; i < 100; i++) {
    await sleep(200)
    if (await evaluate(`document.readyState === 'complete' && document.fonts.status === 'loaded'`)) break
  }
  await sleep(800)

  const dt = 1000 / fps
  const S = {
    f: 0, fps, width, height, dpr, send, evaluate, errors, ease,
    cursor: new Track([width / 2, height / 2]),
    cam: new Track([width / 2, height / 2, 1]),
    scroll: null, // { sel, track }
    pressed: false,
    lastMouse: null,
    log: [],
    events: [],
    sec: (s) => Math.round(s * fps),
    /** Run `seconds` of frames. */
    async wait(seconds) { const n = this.sec(seconds); for (let i = 0; i < n; i++) await this.frame() },
    async frame() {
      const c = this.cursor.at(this.f)
      const cam = this.cam.at(this.f)
      const mx = Math.round(c[0] * 100) / 100, my = Math.round(c[1] * 100) / 100
      if (!mobile && (!this.lastMouse || this.lastMouse[0] !== mx || this.lastMouse[1] !== my)) {
        await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: mx, y: my, button: this.pressed ? 'left' : 'none', buttons: this.pressed ? 1 : 0 })
        this.lastMouse = [mx, my]
      }
      let js = `__vt.advance(${dt})`
      if (this.scroll) {
        const top = this.scroll.track.at(this.f)[0]
        js = `(() => { const el = document.querySelector(${JSON.stringify(this.scroll.sel)}); if (el) el.scrollTo({ top: ${top}, behavior: 'instant' }); return __vt.advance(${dt}) })()`
        if (!this.scroll.track.tween) this.scroll = null
      }
      await evaluate(js)
      if (this.f >= range[0] && this.f < range[1]) {
        const shot = await send('Page.captureScreenshot', { format: 'jpeg', quality, optimizeForSpeed: true })
        fs.writeFileSync(path.join(out, `${String(this.f).padStart(5, '0')}.jpg`), Buffer.from(shot.data, 'base64'))
      } else if (process.env.DRY) {
        // Selector check only: no rendering at all.
      } else {
        // Outside this worker's slice: still run a rendering lifecycle (observers, paint) but raster almost nothing.
        await send('Page.captureScreenshot', { format: 'jpeg', quality: 10, clip: { x: 0, y: 0, width: 4, height: 4, scale: 1 } })
      }
      this.log.push({ f: this.f, cursor: [c[0], c[1]], cam, pressed: this.pressed })
      this.f++
      if (this.f % 120 === 0) process.stdout.write(`  ${this.f} frames (${(this.f / fps).toFixed(1)} s)\n`)
    },
    moveTo(xy, seconds, { arc = 0.12, fn = ease.inOut } = {}) { this.cursor.set(xy, this.sec(seconds), this.f, fn, arc) },
    camTo(cx, cy, z, seconds, fn = ease.camera) { this.cam.set([cx, cy, z], this.sec(seconds), this.f, fn) },
    /** Frame a rect (CSS px) with some margin. */
    camFrame(r, seconds, { margin = 1.18, maxZ = 1.8, dx = 0, dy = 0 } = {}) {
      const z = Math.max(1, Math.min(maxZ, Math.min(width / (r.w * margin), height / (r.h * margin))))
      this.camTo(r.x + r.w / 2 + dx, r.y + r.h / 2 + dy, z, seconds)
    },
    async scrollTo(sel, top, seconds, fn = ease.inOut) {
      const from = await evaluate(`document.querySelector(${JSON.stringify(sel)})?.scrollTop ?? 0`)
      const track = new Track([from])
      track.set([top], this.sec(seconds), this.f, fn)
      this.scroll = { sel, track }
    },
    async rect(sel) {
      const r = await evaluate(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })()`)
      if (!r) throw new Error(`No element for ${sel}`)
      return r
    },
    center: (r) => [r.x + r.w / 2, r.y + r.h / 2],
    /** Rect of the first element matching `sel` whose visible text contains `text`. */
    async rectText(sel, text) {
      const r = await evaluate(`(() => { const e = [...document.querySelectorAll(${JSON.stringify(sel)})].find((n) => n.innerText.includes(${JSON.stringify(text)})); if (!e) return null; const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height } })()`)
      if (!r) throw new Error(`No element for ${sel} containing ${text}`)
      return r
    },
    /** Mark the main scrolling element inside `sel` and return a selector for it. */
    async scroller(sel, tag) {
      const ok = await evaluate(`(() => { const root = document.querySelector(${JSON.stringify(sel)}); if (!root) return false
        const all = [root, ...root.querySelectorAll('*')].filter((n) => n.scrollHeight > n.clientHeight + 20 && /(auto|scroll)/.test(getComputedStyle(n).overflowY))
        all.sort((a, b) => b.clientHeight * b.clientWidth - a.clientHeight * a.clientWidth)
        if (!all[0]) return false; all[0].setAttribute('data-cap', ${JSON.stringify(tag)}); return [all[0].scrollHeight, all[0].clientHeight] })()`)
      if (!ok) throw new Error(`No scroller in ${sel}`)
      return { sel: `[data-cap="${tag}"]`, scrollHeight: ok[0], clientHeight: ok[1] }
    },
    async click({ hold = 0.07 } = {}) {
      const [x, y] = this.cursor.value
      if (mobile) {
        await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
        this.event('tap', { x, y })
        this.pressed = true; await this.wait(hold); this.pressed = false
        await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
        return
      }
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
      this.event('click', { x, y })
      this.pressed = true
      await this.wait(hold)
      this.pressed = false
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 })
    },
    async key(key, { code, mods = 0, keyCode } = {}) {
      const base = { key, code: code ?? (key.length === 1 ? `Key${key.toUpperCase()}` : key), modifiers: mods, windowsVirtualKeyCode: keyCode ?? (key.length === 1 ? key.toUpperCase().charCodeAt(0) : 0) }
      if (key === 'Enter') await send('Input.dispatchKeyEvent', { type: 'keyDown', ...base, text: '\r', unmodifiedText: '\r' })
      else await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base })
      await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base })
      this.event('key', { key })
    },
    async type(text, { cps = 11 } = {}) {
      for (const ch of text) {
        await send('Input.dispatchKeyEvent', { type: 'keyDown', key: ch, text: ch, unmodifiedText: ch, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0) })
        await send('Input.dispatchKeyEvent', { type: 'keyUp', key: ch, windowsVirtualKeyCode: ch.toUpperCase().charCodeAt(0) })
        this.event('type', { ch })
        // Human rhythm: a little faster mid-word, a beat longer at spaces.
        await this.wait((ch === ' ' ? 1.6 : 0.75 + 0.5 * ((text.length * 7 + ch.charCodeAt(0)) % 5) / 5) / cps)
      }
    },
    event(type, data = {}) { this.events.push({ f: this.f, type, ...data }) },
    caption(title, sub, seconds) { this.event('caption', { title, sub, frames: this.sec(seconds) }) },
    async close() {
      fs.writeFileSync(path.join(out, range[0] === 0 ? 'track.json' : `track-${range[0]}.json`), JSON.stringify({ fps, width, height, dpr, frames: this.f, log: this.log, events: this.events, errors }, null, 0))
      ws.close(); chrome.kill()
      try { fs.rmSync(profile, { recursive: true, force: true }) } catch {}
    },
  }
  return S
}
