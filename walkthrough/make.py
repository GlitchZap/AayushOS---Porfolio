"""Builds the walkthrough film end to end from the live site.

usage:  python make.py [--work DIR] [--from STEP]
steps:  dry, capture, assets, compose, score, mux, preview   (--from resumes at a step)

Needs the production build served at SITE (default http://localhost:4173/: `npm run build`, then
`npm run preview -- --port 4173`), Google Chrome, Node 22+, Python 3 with numpy, scipy and Pillow, and ffmpeg.
Final files land in walkthrough/out/.
"""
import argparse
import json
import os
import re
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
STEPS = ['dry', 'capture', 'assets', 'compose', 'score', 'mux', 'preview']


def run(*cmd, env=None, capture=False):
    print('>', ' '.join(str(c) for c in cmd), flush=True)
    r = subprocess.run([str(c) for c in cmd], cwd=HERE, env={**os.environ, **(env or {})}, text=True,
                       stderr=subprocess.PIPE if capture else None)
    if r.returncode:
        sys.exit(f'step failed: {cmd[0]} exited {r.returncode}')
    return r.stderr


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--work', default=os.path.join(HERE, 'work'))
    ap.add_argument('--from', dest='start', default='dry', choices=STEPS)
    a = ap.parse_args()
    W = a.work
    os.makedirs(OUT, exist_ok=True)
    todo = STEPS[STEPS.index(a.start):]
    video, wav, final = f'{OUT}/video-only.mp4', f'{OUT}/score.wav', f'{OUT}/aayush-os-walkthrough.mp4'

    if 'dry' in todo:  # replays the session without rendering, to validate selectors and count frames
        run('node', 'capture/desktop.mjs', f'{W}/dry', 0, 0, env={'DRY': '1'})
    if 'capture' in todo:
        frames = json.load(open(f'{W}/dry/track.json'))['frames']
        run('node', 'capture/run.mjs', f'{W}/cap', frames, 8)
    if 'assets' in todo:
        run('node', 'compose/assets.mjs', f'{W}/cap/desktop/track.json', f'{W}/assets')
    if 'compose' in todo:
        run(sys.executable, 'compose/compose.py', '--cap', f'{W}/cap', '--assets', f'{W}/assets', '--out', video)
    if 'score' in todo:
        run(sys.executable, 'audio/score.py', f'{OUT}/timeline.json', wav)
    if 'mux' in todo:
        # Two-pass EBU R128 normalisation to -16 LUFS, -1.5 dBTP, applied as one linear gain.
        log = run('ffmpeg', '-hide_banner', '-i', wav, '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-', capture=True)
        m = json.loads(re.findall(r'\{[^{}]+\}', log)[-1])
        ln = (f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
              f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true")
        run('ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', video, '-i', wav, '-map', '0:v', '-map', '1:a',
            '-c:v', 'copy', '-af', ln, '-ar', '48000', '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', final)
    if 'preview' in todo:
        run('ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', final, '-vf', 'scale=1280:720:flags=lanczos', '-c:v', 'libx264',
            '-preset', 'slow', '-crf', '24', '-c:a', 'aac', '-b:a', '160k', '-movflags', '+faststart', f'{OUT}/preview-720p.mp4')
        dur = json.load(open(f'{OUT}/timeline.json'))['duration']
        n = 16
        run('ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', final, '-vf',
            f'fps={n / dur:.6f},scale=480:270:flags=lanczos,tile=4x4:padding=6:margin=6:color=0x0b0e16', '-frames:v', '1', '-q:v', '3', f'{OUT}/contact-sheet.jpg')
        run('ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-ss', '34.5', '-i', final, '-frames:v', '1', '-q:v', '2', f'{OUT}/poster.jpg')
    print('done:', final)


if __name__ == '__main__':
    main()
