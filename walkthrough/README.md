# Walkthrough film

A 1920×1080, 60 fps walkthrough of Aayush OS, recorded from the real production build. Every frame comes from
Chrome running the site, and every interaction is a real input event. The camera moves, the cursor, the captions,
the phone frame and the end card are composited afterwards. The music and sound effects are synthesised from scratch
(`audio/score.py`), so there is nothing to license.

## Rebuild it

```powershell
npm run build
npm run preview -- --port 4173
```

Then, in a second terminal:

```powershell
python walkthrough/make.py
```

The finished files go to `walkthrough/out/`. On a 16-core laptop a full build takes about 35 minutes; most of that
is capture. To re-run from a later step, pass `--from compose`, `--from score` or `--from mux`.

Requirements: Google Chrome, Node 22+, Python 3 with numpy, scipy and Pillow, and ffmpeg on PATH.

## How it works

| Step | File | What it does |
| --- | --- | --- |
| Capture | `capture/engine.mjs` | Drives headless Chrome over the DevTools protocol with a virtual clock: `requestAnimationFrame`, timers, `performance.now`, `Date` and every Web Animation advance exactly 1/60 s per frame, so motion is perfectly smooth however slow the screenshot is. Frames are 3200×1800 (the site at 1600×900 CSS px, 2× density), which leaves room to zoom. |
| Desktop take | `capture/desktop.mjs` | One continuous session: boot, the welcome widget, dock magnification, About Me, Spotlight, the ParentBud case study, genie minimize and restore, Projects, Experience, Tech Stack, Terminal and Contact. It records where the camera should look and where the cursor is on every frame. |
| Phone take | `capture/phone.mjs` | The same site at 390×844 (3×) with iPhone safe areas and touch input. |
| Parallel capture | `capture/run.mjs` | Eight workers replay the same session deterministically and each saves one slice of frames. It checks that all workers' logs match and that no frame is missing. |
| Overlays | `compose/assets.mjs` | Renders the cursor, caption chips, phone frame and end card with Chrome in Geist, the site's own font. |
| Compositor | `compose/compose.py` | Sub-pixel camera crops from the 2× frames, the cursor and click rings, glass captions over blurred backgrounds, and the desktop-to-phone transition and end card. It streams frames to ffmpeg (x264, CRF 12, BT.709) and writes `timeline.json`. |
| Score | `audio/score.py` | A D–Bm–G–A progression with a pad, a bell arpeggio, bass and quiet drums. The tempo is fitted so the music resolves on the end card. Clicks, keystrokes, taps and whooshes are placed from `timeline.json`. |
| Mux | `make.py` | Normalises the audio in two passes to −16 LUFS and −1.5 dBTP, encodes it as AAC 320 kbps, and writes the preview, contact sheet and poster. |

The blurred SVG wallpaper is served from a PNG pre-rendered at the same resolution (`capture/wallpaper.mjs`). It
looks the same and halves capture time in software rendering. The site itself is not modified.

## Known limits

- The camera follows the coordinates the script chose, so a large layout change on the site needs the selectors in `desktop.mjs` updated. Running `DRY=1 node capture/desktop.mjs <dir>` checks them in about 20 seconds.
- The Contact form is filled in but never submitted.
- The phone shell is recorded at its real size and placed in a drawn iPhone frame. It is not a device recording.
