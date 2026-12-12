"""Original score and sound effects for the walkthrough, synthesised from scratch: no samples, nothing licensed.

usage: python score.py <timeline.json> <out.wav>

Music: a soft four-chord progression (D, Bm, G, A) with a pad, a bell arpeggio through a ping-pong delay,
a sub bass and quiet half-time drums. The tempo is fitted so the progression resolves on the end card.
Sound effects are placed from the timeline's events (clicks, keys, taps, whooshes, genie, swell).
"""
import json
import sys

import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
rng = np.random.default_rng(11)
tl = json.load(open(sys.argv[1]))
DUR = tl['duration']
N = int((DUR + 1) * SR)
marks = tl['marks']
events = tl['events']


def midi(n):
    return 440.0 * 2 ** ((n - 69) / 12)


def filt(x, kind, f, order=2):
    return sosfilt(butter(order, f, kind, fs=SR, output='sos'), x, axis=0)


def place(buf, t, sig, pan=0.0, gain=1.0):
    i = int(round(t * SR))
    if i >= len(buf) or i < 0:
        return
    if sig.ndim == 1:
        a = (pan + 1) * np.pi / 4  # constant-power pan
        sig = np.stack([sig * np.cos(a), sig * np.sin(a)], 1)
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i] * gain


def env_ar(n, attack, hold, release):
    t = np.arange(n) / SR
    a = np.clip(t / max(attack, 1e-4), 0, 1)
    a = a * a * (3 - 2 * a)
    r = np.where(t < hold, 1.0, np.exp(-(t - hold) / max(release / 4.6, 1e-4)))
    return a * r


# ---------------------------------------------------------------- instruments
def pad_note(freq, dur, amp, attack=0.9, release=1.6):
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2))
    for cents, p in ((-7, -0.55), (0, 0.0), (7, 0.55)):
        f = freq * 2 ** (cents / 1200)
        ph = rng.uniform(0, 2 * np.pi)
        v = np.zeros(n)
        for h in range(1, 10):
            if f * h > 8000:
                break
            v += np.sin(2 * np.pi * f * h * t + ph * h) / h ** 1.7
        a = (p + 1) * np.pi / 4
        out[:, 0] += v * np.cos(a)
        out[:, 1] += v * np.sin(a)
    lfo = 1 + 0.06 * np.sin(2 * np.pi * 0.13 * t + rng.uniform(0, 6))
    return out * (env_ar(n, attack, dur, release) * lfo * amp)[:, None]


def bell(freq, amp, decay=0.6):
    n = int(2.2 * SR)
    t = np.arange(n) / SR
    v = (np.sin(2 * np.pi * freq * t)
         + 0.22 * np.sin(2 * np.pi * 2 * freq * t) * np.exp(-t / 0.18)
         + 0.07 * np.sin(2 * np.pi * 3.01 * freq * t) * np.exp(-t / 0.07))
    return v * np.exp(-t / decay) * (1 - np.exp(-t / 0.0025)) * amp


def bass_note(freq, dur, amp):
    n = int((dur + 0.15) * SR)
    t = np.arange(n) / SR
    v = np.tanh(1.6 * (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(4 * np.pi * freq * t))) / 1.3
    return v * env_ar(n, 0.012, dur, 0.15) * amp


def kick(amp):
    n = int(0.5 * SR)
    t = np.arange(n) / SR
    f = 44 + 80 * np.exp(-t / 0.035)
    v = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.2)
    click = filt(rng.normal(size=n) * np.exp(-t / 0.002), 'high', 2500) * 0.08
    return (v + click) * amp


def hat(amp, decay=0.028):
    n = int(0.25 * SR)
    t = np.arange(n) / SR
    return filt(rng.normal(size=n), 'high', 7500) * np.exp(-t / decay) * amp


def snap(amp):
    n = int(0.3 * SR)
    t = np.arange(n) / SR
    v = filt(rng.normal(size=n), 'bandpass', [1400, 4200]) * (np.exp(-t / 0.05) + 0.6 * np.exp(-np.maximum(t - 0.011, 0) / 0.05) * (t > 0.011))
    return (v + 0.25 * np.sin(2 * np.pi * 320 * t) * np.exp(-t / 0.03)) * amp


# ---------------------------------------------------------------- sound effects
def click_sfx(amp):
    n = int(0.06 * SR)
    t = np.arange(n) / SR
    v = filt(rng.normal(size=n) * np.exp(-t / 0.0022), 'bandpass', [1800, 7000])
    v += 0.45 * np.sin(2 * np.pi * 2300 * t) * np.exp(-t / 0.005) + 0.35 * np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.012)
    return v * amp


def key_sfx(amp):
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    v = filt(rng.normal(size=n) * np.exp(-t / 0.0035), 'bandpass', [1500, 6500])
    v += 0.4 * np.sin(2 * np.pi * rng.uniform(210, 290) * t) * np.exp(-t / 0.01)
    return v * amp


def tap_sfx(amp):
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 950 * t) * np.exp(-t / 0.018) + 0.3 * filt(rng.normal(size=n), 'high', 3000) * np.exp(-t / 0.003)) * amp


def sweep_noise(length, f0, f1, f2, peak=0.6, q=1.1):
    """Band-passed noise whose centre moves f0 -> f1 (at `peak` of the way) -> f2, with a rise-fall envelope."""
    n = int(length * SR)
    u = np.arange(n) / n
    fc = np.where(u < peak, f0 * (f1 / f0) ** (u / peak), f1 * (f2 / f1) ** ((u - peak) / (1 - peak)))
    g = 2 * np.sin(np.pi * np.clip(fc, 30, SR / 7) / SR)
    x = rng.normal(size=n).tolist()
    y = [0.0] * n
    low = band = 0.0
    damp = 1 / q
    for i, (xi, gi) in enumerate(zip(x, g.tolist())):  # time-varying state-variable filter
        high = xi - low - damp * band
        band += gi * high
        low += gi * band
        y[i] = band
    e = np.where(u < peak, (u / peak) ** 2, ((1 - u) / (1 - peak)) ** 1.5)
    return np.asarray(y) * e


def pan_sweep(mono, p0, p1):
    a = (np.linspace(p0, p1, len(mono)) + 1) * np.pi / 4
    return np.stack([mono * np.cos(a), mono * np.sin(a)], 1)


def reverb_ir(sec=2.6):
    n = int(sec * SR)
    t = np.arange(n) / SR
    e = np.exp(-6.91 * t / sec)
    ir = np.stack([rng.normal(size=n) * e, rng.normal(size=n) * e], 1)
    ir = filt(ir, 'low', 5500)
    ir[: int(0.018 * SR)] = 0  # pre-delay
    return ir / np.sqrt((ir ** 2).sum(0)).max()


# ---------------------------------------------------------------- arrangement
CHORDS = [
    dict(pad=[50, 57, 61, 64, 66], arp=[62, 66, 69, 73, 74], bass=38),  # Dmaj9
    dict(pad=[47, 54, 57, 62, 66], arp=[59, 62, 66, 69, 71], bass=35),  # Bm9
    dict(pad=[43, 50, 54, 57, 62], arp=[62, 66, 67, 71, 74], bass=31),  # Gmaj7
    dict(pad=[45, 52, 57, 59, 64], arp=[61, 64, 69, 71, 73], bass=33),  # A add9
]
first_whoosh = next(e for e in events if e['type'] == 'whoosh')
t0 = first_whoosh['t'] + first_whoosh.get('len', 2.5)  # groove starts as the camera lands on the desktop
Tc = marks['card'] - 0.1  # resolution lands with the end card
segs = max(4, 4 * round((Tc - t0) / 19.2))  # whole progressions, each chord two bars
seg = (Tc - t0) / segs
bar, beat = seg / 2, seg / 8
print(f'tempo {60 / beat:.1f} bpm, {segs} chords, groove {t0:.2f}-{Tc:.2f} s')

pad = np.zeros((N, 2)); arp = np.zeros((N, 2)); bass = np.zeros((N, 2)); drums = np.zeros((N, 2)); sfx = np.zeros((N, 2))
kicks = []

# Pad: the intro chord swells under the boot screen and push-in, then follows the progression.
for m in CHORDS[0]['pad']:
    place(pad, 0.2, pad_note(midi(m), t0 + seg - 0.2, 0.038, attack=3.2))
for k in range(1, segs):
    for m in CHORDS[k % 4]['pad']:
        place(pad, t0 + k * seg, pad_note(midi(m), seg, 0.038))

patterns = [[0, 1, 2, 3, 4, 3, 2, 1], [0, 2, 1, 3, 2, 4, 3, 2]]
t_bass, t_drums, t_drop = t0 + 2 * bar, t0 + 4 * bar, Tc - bar
for k in range(segs):
    c = CHORDS[k % 4]
    for b in range(2):
        tb = t0 + k * seg + b * bar
        for i, idx in enumerate(patterns[b]):
            ramp = min(1.0, 0.45 + 0.55 * (tb - t0) / (4 * bar))
            vel = (1.0 if i % 4 == 0 else 0.72) * rng.uniform(0.88, 1.0) * ramp
            place(arp, tb + i * beat / 2 + rng.normal(0, 0.003), bell(midi(c['arp'][idx] + 12), 0.12 * vel), pan=0.25 if i % 2 else -0.25)
        if tb >= t_bass - 1e-6:
            place(bass, tb, bass_note(midi(c['bass']), 1.7 * beat, 0.24))
            place(bass, tb + 2 * beat, bass_note(midi(c['bass']), 1.5 * beat, 0.2))
        if t_drums - 1e-6 <= tb < t_drop - 1e-6:
            for q in (0, 2):
                place(drums, tb + q * beat, kick(0.42)); kicks.append(tb + q * beat)
            if b == 1:
                place(drums, tb + 3.5 * beat, kick(0.18)); kicks.append(tb + 3.5 * beat)
            place(drums, tb + 2 * beat, snap(0.07), pan=0.05)
            for e8 in range(8):
                place(drums, tb + e8 * beat / 2 + beat / 4, hat(0.05 if e8 % 2 == 0 else 0.03), pan=0.3)
            for s16 in range(16):
                place(drums, tb + s16 * beat / 4 + rng.normal(0, 0.002), hat(0.012 * rng.uniform(0.5, 1), 0.015), pan=-0.35)

# Resolution on the end card: a full D chord, a rolled bell chord and a long low D.
for m in CHORDS[0]['pad'] + [69]:
    place(pad, Tc, pad_note(midi(m), DUR - Tc, 0.038, attack=0.25, release=2.5))
for i, m in enumerate([74, 78, 81, 85, 86]):
    place(arp, Tc + 0.045 * i, bell(midi(m), 0.1, decay=1.4), pan=-0.3 + 0.15 * i)
place(bass, Tc, bass_note(midi(38), DUR - Tc - 0.5, 0.22))
place(drums, Tc, kick(0.32)); kicks.append(Tc)

# Sidechain: pad and bass breathe with the kick.
duck_env = np.zeros(N)
tk = np.arange(int(0.6 * SR)) / SR
for k in kicks:
    i = int(k * SR)
    j = min(N, i + len(tk))
    duck_env[i:j] = np.maximum(duck_env[i:j], np.exp(-tk / 0.16)[: j - i])
duck = (1 - 0.32 * duck_env)[:, None]
pad = filt(pad, 'low', 2600) * duck
bass = filt(bass, 'low', 420) * duck

# Bell arpeggio: dotted-eighth ping-pong delay, darker repeats.
d = int(0.75 * beat * SR)
wet = np.zeros_like(arp)
for r in range(1, 6):
    shifted = np.zeros_like(arp)
    shifted[r * d:] = arp[: N - r * d]
    if r % 2:
        shifted = shifted[:, ::-1]
    wet += shifted * 0.38 ** r
arp = arp + filt(wet, 'low', 3200)

# Sound effects from the timeline.
genie_n = 0
for e in events:
    t, kind = e['t'], e['type']
    if kind == 'click':
        place(sfx, t, click_sfx(0.2), pan=0.05)
        place(sfx, t + 0.085, click_sfx(0.1), pan=0.05)
    elif kind == 'type':
        place(sfx, t, key_sfx(0.09 * rng.uniform(0.7, 1.15)), pan=rng.uniform(-0.15, 0.15))
    elif kind == 'key':
        place(sfx, t, key_sfx(0.14))
    elif kind == 'tap':
        place(sfx, t, tap_sfx(0.13), pan=0.35)
    elif kind == 'whoosh':
        L = e.get('len', 1.2)
        place(sfx, t, pan_sweep(sweep_noise(L, 260, 2400, 700, peak=0.62), -0.5, 0.5) * 0.11)
    elif kind == 'genie':
        down = genie_n % 2 == 0
        genie_n += 1
        place(sfx, t, pan_sweep(sweep_noise(0.75, 3200 if down else 500, 1400, 380 if down else 3000, peak=0.35), 0.1, 0.0) * 0.1)
    elif kind == 'swell':
        sw = sweep_noise(bar + 0.06, 400, 5200, 5200, peak=0.98, q=0.8)
        place(sfx, Tc - bar, pan_sweep(sw, -0.2, 0.2) * 0.09)

# Room: one shared reverb.
ir = reverb_ir()
send = pad * 0.35 + arp * 0.5 + drums * 0.08 + sfx * 0.12
verb = np.stack([fftconvolve(send[:, ch], ir[:, ch])[:N] for ch in range(2)], 1)

music = pad + arp + bass + drums + verb * 0.33
for name, stem in (('pad', pad), ('arp', arp), ('bass', bass), ('drums', drums), ('reverb', verb * 0.33), ('sfx', sfx)):
    rms = np.sqrt((stem ** 2).mean()) + 1e-12
    print(f'  {name:7s} rms {20 * np.log10(rms):6.1f} dB   peak {20 * np.log10(np.abs(stem).max() + 1e-12):6.1f} dB')
mix = music * 0.85 + sfx

# Fade the tail with the picture, then gentle saturation and a -1 dBFS peak ceiling.
t = np.arange(N) / SR
fade = np.clip((DUR - t) / 1.4, 0, 1) ** 1.5
mix *= fade[:, None]
mix /= np.abs(mix).max()
mix = np.tanh(1.4 * mix) / np.tanh(1.4)
mix = mix[: int(DUR * SR)] * 0.89
assert np.isfinite(mix).all() and np.abs(mix).max() <= 0.9
wavfile.write(sys.argv[2], SR, (mix * 32767).astype(np.int16))
print(f'wrote {sys.argv[2]}: {DUR:.2f} s stereo {SR} Hz')
