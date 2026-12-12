"""Composites the captured takes into the finished 1920x1080, 60 fps film.

usage: python compose.py --cap <captureDir> --assets <assetsDir> --out <video.mp4>
       python compose.py ... --stills 0,6.5,20   (write PNG stills at those output seconds instead)

The camera, cursor and events come from the capture's track.json, so every zoom and pan is a
sub-pixel crop of the 2x-resolution frames: no frame is ever upscaled past its native detail
at the zoom levels used. Writes timeline.json (event times for the score) next to the output.
"""
import argparse
import json
import math
import os
import subprocess
import sys
from multiprocessing import Pool

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

W, H, FPS = 1920, 1080, 60
VW, VH, DPR = 1600, 900, 2  # desktop capture viewport (CSS px) and density
BASE = W / VW  # output px per CSS px at zoom 1

# Output timeline (frames)
HOLD = 40  # the stage and display fade in before the capture starts playing
TRANS = 66  # desktop steps back, phone slides in
OUTRO = 46  # desktop and phone fade away
CARD = 228  # end card in, hold, fade to black


def clamp(t, a=0.0, b=1.0):
    return a if t < a else b if t > b else t


def ease_io(t):
    t = clamp(t)
    return 4 * t * t * t if t < 0.5 else 1 - (-2 * t + 2) ** 3 / 2


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def smooth(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- per-worker state
G = {}


def rounded_mask(w, h, r, ss=3):
    m = Image.new('L', (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, w * ss - 1, h * ss - 1), radius=max(0, r * ss), fill=255)
    return m.resize((w, h), Image.LANCZOS)


def stage_background():
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x - W * 0.5) / (W * 0.62)) ** 2 + ((y - H * 0.46) / (H * 0.62)) ** 2)
    k = np.clip(d, 0, 1.25)[..., None] / 1.25
    inner, outer = np.array([15, 21, 38], np.float32), np.array([4, 6, 12], np.float32)
    img = inner * (1 - k) + outer * k
    img += np.random.default_rng(7).normal(0, 0.9, img.shape)  # dither: no banding in the dark gradient
    return Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB')


def soft_shadow(w, h, r, blur, opacity, pad):
    m = Image.new('L', (w + 2 * pad, h + 2 * pad), 0)
    ImageDraw.Draw(m).rounded_rectangle((pad, pad, pad + w, pad + h), radius=r, fill=int(255 * opacity))
    return m.filter(ImageFilter.GaussianBlur(blur))


def init(cfg):
    G.update(cfg)
    a = cfg['assets']
    G['bg'] = stage_background()
    cur = Image.open(os.path.join(a, 'cursor.png')).convert('RGBA')
    pad = 64
    big = Image.new('RGBA', (cur.width + 2 * pad, cur.height + 2 * pad), (0, 0, 0, 0))
    big.paste(cur, (pad, pad))
    G['cursor'], G['hot'] = big, (48 + pad, 40 + pad)  # arrow tip inside the 4x sprite
    G['chips'] = {}
    for c in cfg['captions']:
        img = Image.open(os.path.join(a, c['png'])).convert('RGBA')
        G['chips'][c['png']] = (img, img.getchannel('A').point(lambda v: 255 if v > 6 else 0))
    G['phone_body'] = Image.open(os.path.join(a, 'phone-body.png')).convert('RGBA')
    G['phone_top'] = Image.open(os.path.join(a, 'phone-top.png')).convert('RGBA')
    G['phone_mask'] = Image.open(os.path.join(a, 'phone-mask.png')).convert('L')
    pb = G['phone_body']
    G['phone_shadow'] = soft_shadow(pb.width - 8, pb.height - 8, 60, 28, 0.6, 60)
    G['page_shadow_ref'] = soft_shadow(1152, 648, 18, 34, 0.62, 90)  # for the page at zoom 0.6
    G['end'] = {k: Image.open(os.path.join(a, f'{k}.png')).convert('RGBA') for k in ('end-logo', 'end-name', 'end-role')}
    G['layout'] = json.load(open(os.path.join(a, 'layout.json')))
    G['frame_cache'] = {}


def load_desk(c):
    cache = G['frame_cache']
    if c not in cache:
        if len(cache) > 3:
            cache.clear()
        cache[c] = Image.open(os.path.join(G['cap'], 'desktop', f'{c:05d}.jpg')).convert('RGB')
    return cache[c]


def paste_sub(dst, img, x, y, alpha=1.0, mask=None):
    """Paste RGBA `img` with its top-left at float (x, y), resampled for sub-pixel accuracy."""
    X, Y = math.floor(x), math.floor(y)
    fx, fy = x - X, y - Y
    if fx > 1e-3 or fy > 1e-3:
        pad = Image.new('RGBA', (img.width + 2, img.height + 2), (0, 0, 0, 0))
        pad.paste(img, (1, 1))
        img = pad.resize((img.width + 1, img.height + 1), Image.BICUBIC, box=(1 - fx, 1 - fy, 2 - fx + img.width, 2 - fy + img.height))
    a = img.getchannel('A') if mask is None else mask
    if alpha < 0.999:
        a = a.point(lambda v: int(v * alpha))
    dst.paste(img.convert('RGB'), (X, Y), a)


# ---------------------------------------------------------------- the desktop page under a camera
def place_page(img, cx, cy, z, alpha, base=None):
    """Return (frame, mapping) with the 1600x900 page seen by a camera centred on CSS point (cx, cy)."""
    s = BASE * z
    if z >= 0.9995 and alpha >= 0.999 and base is None:
        hw, hh = VW / 2 / z, VH / 2 / z
        cx, cy = clamp(cx, hw, VW - hw), clamp(cy, hh, VH - hh)
        box = (max(0.0, (cx - hw) * DPR), max(0.0, (cy - hh) * DPR), min(img.width, (cx + hw) * DPR), min(img.height, (cy + hh) * DPR))
        return img.resize((W, H), Image.LANCZOS, box=box), (cx, cy, s)
    frame = (base or G['bg']).copy()
    x0, y0 = W / 2 - cx * s, H / 2 - cy * s
    pw, ph = VW * s, VH * s
    X0, Y0, X1, Y1 = math.ceil(x0), math.ceil(y0), math.floor(x0 + pw), math.floor(y0 + ph)
    box = ((X0 - x0) / s * DPR, (Y0 - y0) / s * DPR, (X1 - x0) / s * DPR, (Y1 - y0) / s * DPR)
    small = img.resize((X1 - X0, Y1 - Y0), Image.LANCZOS, box=box)
    k = z / 0.6
    sh = G['page_shadow_ref']
    shw, shh = max(1, round(sh.width * k)), max(1, round(sh.height * k))
    shadow = sh.resize((shw, shh), Image.BILINEAR)
    if alpha < 0.999:
        shadow = shadow.point(lambda v: int(v * alpha))
    frame.paste((0, 0, 0), (round(x0 + pw / 2 - shw / 2), round(y0 + ph / 2 - shh / 2 + 22 * k)), shadow)
    r = 18 * k * clamp((1 - z) / 0.06)
    mask = rounded_mask(X1 - X0, Y1 - Y0, r, ss=2) if r > 0.3 else Image.new('L', (X1 - X0, Y1 - Y0), 255)
    if alpha < 0.999:
        mask = mask.point(lambda v: int(v * alpha))
    frame.paste(small, (X0, Y0), mask)
    if r > 0.3:  # faint rim so a dark page still reads as a display on the dark stage
        rim = Image.new('L', (X1 - X0, Y1 - Y0), 0)
        ImageDraw.Draw(rim).rounded_rectangle((0, 0, X1 - X0 - 1, Y1 - Y0 - 1), radius=r, outline=int(46 * alpha * clamp((1 - z) / 0.06)), width=1)
        frame.paste((255, 255, 255), (X0, Y0), rim)
    return frame, (cx, cy, s)


def draw_cursor(frame, pos, s, z, pressed, alpha):
    if alpha <= 0.01:
        return
    spr, (hx, hy) = G['cursor'], G['hot']
    f = 0.3125 * BASE * (z ** 0.55 if z >= 1 else z) / 4 * (0.9 if pressed else 1)
    px, py = pos
    s0 = 32  # start the patch inside the sprite's transparent margin so the sub-pixel box never goes negative
    X, Y = math.floor(px + (s0 - hx) * f), math.floor(py + (s0 - hy) * f)
    bx0, by0 = hx + (X - px) / f, hy + (Y - py) / f
    pw, ph = int((spr.width - bx0) * f) - 1, int((spr.height - by0) * f) - 1
    patch = spr.resize((pw, ph), Image.LANCZOS, box=(bx0, by0, bx0 + pw / f, by0 + ph / f))
    a = patch.getchannel('A')
    if alpha < 0.999:
        a = a.point(lambda v: int(v * alpha))
    frame.paste(patch.convert('RGB'), (X, Y), a)


def draw_ring(frame, pos, t, scale, fill=False):
    r = (6 + 18 * ease_out(t)) * scale
    a = 0.5 * (1 - t) ** 1.6
    if a < 0.01:
        return
    ss = 4
    size = math.ceil(2 * r + 8)
    m = Image.new('L', (size * ss, size * ss), 0)
    c = size * ss / 2
    if fill:
        ImageDraw.Draw(m).ellipse((c - r * ss, c - r * ss, c + r * ss, c + r * ss), fill=int(255 * a))
    else:
        ImageDraw.Draw(m).ellipse((c - r * ss, c - r * ss, c + r * ss, c + r * ss), outline=int(255 * a), width=int(2.2 * ss * scale))
    m = m.resize((size, size), Image.LANCZOS)
    frame.paste((255, 255, 255), (round(pos[0] - size / 2), round(pos[1] - size / 2)), m)


def draw_caption(frame, cap, o):
    o0, dur = cap['o'], cap['frames']
    if not (o0 <= o < o0 + dur):
        return
    tin, tout = (o - o0) / 24, (o0 + dur - o) / 22
    op = ease_out(tin) * smooth(tout)
    if op <= 0.01:
        return
    img, shape = G['chips'][cap['png']]
    y_off = 16 * (1 - ease_out(tin))
    pos = cap.get('pos', 'bottom')
    x = W - 64 - img.width if pos == 'bottom-right' else 64
    y = (60 if pos == 'top' else H - 60 - img.height) + y_off
    X, Y = int(x), int(round(y))
    region = frame.crop((X, Y, X + img.width, Y + img.height)).filter(ImageFilter.GaussianBlur(16))
    frame.paste(region, (X, Y), shape.point(lambda v: int(v * op)))
    paste_sub(frame, img, x, y, op)


def place_phone(frame, cx, cy, alpha, pc, taps):
    body, top, smask = G['phone_body'], G['phone_top'], G['phone_mask']
    x0, y0 = cx - body.width / 2, cy - body.height / 2
    sh = G['phone_shadow']
    a_sh = sh.point(lambda v: int(v * alpha)) if alpha < 0.999 else sh
    frame.paste((0, 0, 0), (round(x0 - 56), round(y0 - 60 + 26)), a_sh)
    paste_sub(frame, body, x0, y0, alpha)
    sx, sy, sw, shh = G['phone_screen']
    shot = Image.open(os.path.join(G['cap'], 'phone', f'{pc:05d}.jpg')).convert('RGB').resize((sw, shh), Image.LANCZOS)
    screen = shot.convert('RGBA')
    screen.putalpha(smask)
    paste_sub(frame, screen, x0 + sx, y0 + sy, alpha)
    for t in taps:  # (x, y, age 0..1) in CSS px of the phone
        draw_ring(frame, (x0 + sx + t[0] * sw / 390, y0 + sy + t[1] * shh / 844), t[2], 1.25, fill=True)
    paste_sub(frame, top, x0, y0, alpha)


# ---------------------------------------------------------------- one output frame
def render(o):
    T = G['T']
    log, Nd = G['log'], G['Nd']
    if o < T['desk_end']:
        c = max(0, o - HOLD)
        e = log[c]
        cx, cy, z = e['cam']
        alpha = smooth((o - 6) / 50)
        if o < 96:
            z *= 0.94 + 0.06 * ease_out(o / 96)
        frame, (mcx, mcy, s) = place_page(load_desk(c), cx, cy, z, alpha)
        cur_a = G['cursor_alpha'][c]
        if cur_a > 0:
            pos = ((e['cursor'][0] - mcx) * s + W / 2, (e['cursor'][1] - mcy) * s + H / 2)
            for fc in G['clicks']:
                if 0 <= c - fc < 24:
                    draw_ring(frame, pos, (c - fc) / 24, clamp(s / BASE, 0.8, 1.5) ** 0.5)
            draw_cursor(frame, pos, s, z, e['pressed'], cur_a)
    else:
        p = ease_io((o - T['desk_end']) / TRANS)
        q = smooth((o - T['outro']) / OUTRO)
        # Desktop steps back to the left and the phone takes the right, the pair centred as one group.
        z = (1 + (0.56 - 1) * p) * (1 - 0.03 * q)
        cx = 800 + (1136 - 800) * p
        frame = G['bg'].copy()
        if q < 1:
            frame, _ = place_page(load_desk(Nd - 1), cx, 450, min(z, 0.9999) if p > 0 else 1, 1 - q, base=frame if p > 0 else None)
            pc = int(clamp(o - T['phone_start'] + G['p0'], G['p0'], G['Np'] - 1))
            taps = [(t['x'], t['y'], (pc - t['f']) / 22) for t in G['taps'] if 0 <= pc - t['f'] < 22 and o >= T['phone_start']]  # pc already offset by p0
            place_phone(frame, 1532 + 700 * (1 - p), 540 + 10 * q, (1 - q) * smooth(p * 1.6), pc, taps)
        # End card
        k = o - T['card']
        if k >= 0:
            fade = smooth((T['total'] - o) / 60)
            for i, name in enumerate(('end-logo', 'end-name', 'end-role')):
                t = (k - i * 8) / 34
                if t <= 0:
                    continue
                lx, ly, _, _ = G['layout'][name]
                paste_sub(frame, G['end'][name], lx, ly + 18 * (1 - ease_out(t)), ease_out(t) * fade)
        if o >= T['total'] - 60:
            black = Image.new('RGB', (W, H), (0, 0, 0))
            frame = Image.blend(frame, black, 1 - smooth((T['total'] - o) / 60))
    for cap in G['caps']:
        draw_caption(frame, cap, o)
    return frame.tobytes()


# ---------------------------------------------------------------- main
def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--cap', required=True)
    ap.add_argument('--assets', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--stills', default='')
    ap.add_argument('--workers', type=int, default=max(2, (os.cpu_count() or 8) - 3))
    args = ap.parse_args()

    desk = json.load(open(os.path.join(args.cap, 'desktop', 'track.json')))
    # Each frame's cursor comes from the worker that rendered it: workers can differ by a few px where a
    # measurement landed mid-animation, and the drawn cursor must match the hover state in the pixels.
    ddir = os.path.join(args.cap, 'desktop')
    starts = sorted([0] + [int(f[6:-5]) for f in os.listdir(ddir) if f.startswith('track-') and f.endswith('.json')])
    for k, st in enumerate(starts):
        if st == 0:
            continue
        end = starts[k + 1] if k + 1 < len(starts) else desk['frames']
        wlog = json.load(open(os.path.join(ddir, f'track-{st}.json')))['log']
        desk['log'][st:end] = wlog[st:end]
    phone = json.load(open(os.path.join(args.cap, 'phone', 'track.json')))
    caps_meta = json.load(open(os.path.join(args.assets, 'captions.json')))
    Nd, Np = desk['frames'], phone['frames']

    T = {'desk_end': HOLD + Nd}
    T['phone_start'] = T['desk_end'] + TRANS
    T['outro'] = T['phone_start'] + Np - 50
    T['card'] = T['outro'] + OUTRO - 10
    T['total'] = T['card'] + CARD

    # Cursor visibility with short fades.
    vis = np.zeros(Nd)
    on, last = False, 0
    events = sorted(desk['events'], key=lambda e: e['f'])
    toggles = {e['f']: e['type'] == 'cursorShow' for e in events if e['type'] in ('cursorShow', 'cursorHide')}
    state = 0.0
    for c in range(Nd):
        if c in toggles:
            on = toggles[c]
        state = clamp(state + (1 / 15 if on else -1 / 15))
        vis[c] = smooth(state)

    caps = []
    for c in caps_meta:
        if c.get('id') == 'phone':
            caps.append({**c, 'o': T['phone_start'] + 20, 'frames': Np - 60})
        else:
            # Keep chips off what the shot is about: the dock, genie target and the framed welcome widget.
            pos = {'The dock': 'top', 'Genie minimize': 'top', 'Aayush OS': 'bottom-right'}.get(c['title'], 'bottom')
            caps.append({**c, 'o': HOLD + c['f'], 'pos': pos})

    pj = json.load(open(os.path.join(args.assets, 'phone.json')))
    # The phone take opens on a blank page while the site loads: start on its first rendered frame.
    p0 = next(f for f in range(Np) if np.asarray(Image.open(os.path.join(args.cap, 'phone', f'{f:05d}.jpg')).convert('L').reduce(8)).mean() > 30)
    cfg = {
        'cap': args.cap, 'assets': args.assets, 'T': T, 'log': desk['log'], 'Nd': Nd, 'Np': Np,
        'clicks': [e['f'] for e in events if e['type'] == 'click'],
        'taps': [e for e in phone['events'] if e['type'] == 'tap'],
        'cursor_alpha': vis.tolist(), 'captions': caps_meta, 'caps': caps, 'phone_screen': pj['screen'], 'p0': p0,
    }

    # Timeline for the score, in seconds.
    sec = lambda f: round(f / FPS, 4)
    tl = {'fps': FPS, 'duration': sec(T['total']), 'marks': {k: sec(v) for k, v in T.items()}, 'events': []}
    for e in events:
        if e['type'] in ('click', 'key', 'type', 'whoosh', 'genie'):
            tl['events'].append({'t': sec(HOLD + e['f']), 'type': e['type'], **({'len': e['len']} if 'len' in e else {})})
    for e in cfg['taps']:
        tl['events'].append({'t': sec(T['phone_start'] + e['f'] - p0), 'type': 'tap'})
    tl['events'] += [{'t': sec(T['desk_end']), 'type': 'whoosh', 'len': 1.3}, {'t': sec(T['card'] - 6), 'type': 'swell'}]
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    json.dump(tl, open(os.path.join(os.path.dirname(os.path.abspath(args.out)), 'timeline.json'), 'w'), indent=1)
    print(f"timeline: {T['total']} frames = {T['total'] / FPS:.2f} s", flush=True)

    if args.stills:
        init(cfg)
        for s_ in args.stills.split(','):
            o = int(float(s_) * FPS)
            Image.frombytes('RGB', (W, H), render(o)).save(f"{os.path.splitext(args.out)[0]}-{float(s_):05.1f}s.png")
        return

    ff = subprocess.Popen([
        'ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-framerate', str(FPS), '-i', '-',
        '-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=lanczos+accurate_rnd+full_chroma_int,format=yuv420p',
        '-c:v', 'libx264', '-preset', 'slow', '-crf', '12', '-x264-params', 'aq-mode=3:deblock=-1,-1',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv',
        '-movflags', '+faststart', args.out], stdin=subprocess.PIPE)
    with Pool(args.workers, initializer=init, initargs=(cfg,)) as pool:
        for i, buf in enumerate(pool.imap(render, range(T['total']), chunksize=4)):
            ff.stdin.write(buf)
            if i % 300 == 0:
                print(f'  {i}/{T["total"]}', flush=True)
    ff.stdin.close()
    sys.exit(ff.wait())


if __name__ == '__main__':
    main()
