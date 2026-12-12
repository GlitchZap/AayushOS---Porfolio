type Rect = { x: number; y: number; w: number; h: number }

const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const smooth = (t: number) => t * t * (3 - 2 * t)

/**
 * One frame of the macOS genie at progress p (0 = window, 1 = in the dock).
 * The bottom edge funnels into the target first, then the body pours in after it.
 * Returns the vertical squash and a clip-path in the window's own coordinates.
 */
export function genieFrame(p: number, r: Rect, t: { left: number; top: number; width: number; height: number }) {
  const half = (t.width * 0.8) / 2
  const cx = t.left + t.width / 2
  const dockY = t.top + t.height / 2
  const top = r.y + (t.top - r.y) * smooth(clamp01((p - 0.3) / 0.7))
  const bottom = r.y + r.h + (dockY - r.y - r.h) * smooth(clamp01(p / 0.55))
  const pinch = smooth(clamp01(p / 0.45))
  const left: string[] = []
  const right: string[] = []
  const N = 20
  for (let i = 0; i <= N; i++) {
    const v = i / N
    const k = smooth(clamp01((top + v * (bottom - top) - r.y) / Math.max(1, dockY - r.y))) * pinch
    left.push(`${((cx - half - r.x) * k).toFixed(1)}px ${(v * 100).toFixed(2)}%`)
    right.push(`${(r.w + (cx + half - r.x - r.w) * k).toFixed(1)}px ${(v * 100).toFixed(2)}%`)
  }
  return { y: top, scaleY: Math.max(0.001, (bottom - top) / r.h), clip: `polygon(${[...left, ...right.reverse()].join(',')})` }
}
