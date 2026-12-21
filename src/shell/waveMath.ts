/**
 * The dithered "signal" texture on the menu's left edge: a sideways audio
 * spectrum. Each pixel row is a frequency bar growing out of the left edge;
 * bars peak around the focused menu item and fade above and below. Drawn
 * at low resolution through a 4×4 Bayer matrix so it reads as stipple.
 * Pure functions, so the look is testable without a canvas.
 */

export const BAYER4 = [
  [0, 8, 2, 10],
  [12, 4, 14, 6],
  [3, 11, 1, 9],
  [15, 7, 13, 5],
] as const

/** Ordered-dither threshold for a pixel, in (0, 1). */
export const bayerThreshold = (x: number, y: number) => (BAYER4[y & 3][x & 3] + 0.5) / 16

/** Bar length for one row at time t (seconds), 0–1. Layered drifting sines, deterministic per seed. */
export function waveLength(row: number, t: number, seed = 0): number {
  const s = seed * 1.618
  const v =
    0.5 * Math.sin(row * 0.21 + t * 1.3 + s) +
    0.3 * Math.sin(row * 0.57 - t * 2.1 + s * 2) +
    0.2 * Math.sin(row * 1.37 + t * 3.7 + s * 3)
  // v is in [-1, 1]; bias up so most rows show something.
  return Math.min(1, Math.max(0, 0.45 + 0.55 * v))
}

/** How strongly a row shows, peaking at the focus row. `floor` keeps a faint hum everywhere. */
export function envelope(row: number, focusRow: number, spread: number, floor = 0.12): number {
  const d = (row - focusRow) / spread
  return floor + (1 - floor) * Math.exp(-d * d)
}

export interface WaveFrame {
  /** Seconds. */
  t: number
  /** Focus row in cells; the active item's vertical centre. */
  focusRow: number
  /** Rows either side of focus that stay bright. */
  spread: number
  /** Extra amplitude from a recent sound, 0–1, decaying. */
  kick: number
  /** Overall strength, 0–1. */
  gain: number
  seed?: number
  /** Accent and neutral colours as [r, g, b]. */
  accent: readonly [number, number, number]
  neutral: readonly [number, number, number]
}

/** Paint one frame into an RGBA buffer `width × height` cells (one cell per pixel; scale up with CSS). */
export function renderWave(img: { data: Uint8ClampedArray | number[]; width: number; height: number }, f: WaveFrame) {
  const { data, width: w, height: h } = img
  const amp = Math.min(1, f.gain * (1 + f.kick))
  for (let y = 0; y < h; y++) {
    const env = envelope(y, f.focusRow, f.spread)
    const len = Math.max(0.0001, waveLength(y, f.t, f.seed) * env * (0.6 + 0.4 * amp) * w)
    const near = Math.exp(-(((y - f.focusRow) / (f.spread * 0.6)) ** 2))
    const [r, g, b] = mix(f.neutral, f.accent, near)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      // Bright at the edge, thinning out along the bar.
      const fall = Math.max(0, 1 - x / len)
      const on = fall * fall * amp * (0.5 + 0.5 * env) > bayerThreshold(x, y)
      data[i] = r
      data[i + 1] = g
      data[i + 2] = b
      data[i + 3] = on ? 255 : 0
    }
  }
}

const mix = (a: readonly number[], b: readonly number[], k: number) =>
  [0, 1, 2].map((i) => Math.round(a[i] + (b[i] - a[i]) * k)) as [number, number, number]
