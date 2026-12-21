/**
 * "Comms Squelch": a field radio keying open. Rendered sample by sample into
 * a buffer (no audio files), so it matches the reference closely:
 *
 *  - a double-click key-up, the second click louder;
 *  - a tail of dense crackle (many small pops, not smooth hiss), band-limited
 *    like a small speaker, over a buzzy ~1 kHz hum;
 *  - the tail holds, steps down once, then a squelch gate shuts it in 10 ms.
 *
 * Pure functions: give it a seed and a spec, get samples back.
 */

export interface ClickSpec {
  at: number
  dur: number
  lo: number
  hi: number
  decay: number
  /** Adds a short pitched ring at this frequency. */
  ring?: number
  db: number
}

export interface TailSpec {
  at: number
  dur: number
  /** Loudness breakpoints over the tail: [seconds, dBFS]. */
  levels: [number, number][]
  /** Top of the speaker band; lower = more muffled. */
  hi?: number
  /** Hum frequency. */
  hum?: number
  humDb?: number
  /** Pops per second; more = denser crackle. */
  rate?: number
}

export interface SquelchSpec {
  clicks: ClickSpec[]
  tails: TailSpec[]
}

// ---------- DSP helpers ----------

function rng(seed: number) {
  let s = seed >>> 0 || 1
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  const gauss = () => {
    const u = Math.max(next(), 1e-12)
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next())
  }
  return { next, gauss }
}

type FilterType = 'lowpass' | 'highpass' | 'bandpass'

/** RBJ biquad, applied in place. */
function biquad(x: Float32Array, sr: number, type: FilterType, f: number, q = Math.SQRT1_2) {
  const w = (2 * Math.PI * Math.min(f, sr * 0.45)) / sr
  const cos = Math.cos(w)
  const alpha = Math.sin(w) / (2 * q)
  let b0: number, b1: number, b2: number
  if (type === 'lowpass') [b0, b1, b2] = [(1 - cos) / 2, 1 - cos, (1 - cos) / 2]
  else if (type === 'highpass') [b0, b1, b2] = [(1 + cos) / 2, -(1 + cos), (1 + cos) / 2]
  else [b0, b1, b2] = [alpha, 0, -alpha]
  const a0 = 1 + alpha
  const a1 = -2 * cos
  const a2 = 1 - alpha
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0
  for (let i = 0; i < x.length; i++) {
    const y = (b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2) / a0
    x2 = x1
    x1 = x[i]
    y2 = y1
    y1 = y
    x[i] = y
  }
  return x
}

const band = (x: Float32Array, sr: number, lo: number, hi: number) =>
  biquad(biquad(x, sr, 'highpass', lo), sr, 'lowpass', hi)

function normRms(x: Float32Array) {
  let s = 0
  for (const v of x) s += v * v
  const k = 1 / (Math.sqrt(s / x.length) + 1e-12)
  for (let i = 0; i < x.length; i++) x[i] *= k
  return x
}

const dbToGain = (db: number) => 10 ** (db / 20)

function interp(t: number, pts: [number, number][]) {
  if (t <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i]
    const [t0, v0] = pts[i - 1]
    if (t <= t1) return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0 || 1)
  }
  return pts[pts.length - 1][1]
}

// ---------- Layers ----------

function click(c: ClickSpec, sr: number, r: ReturnType<typeof rng>) {
  const n = Math.round(c.dur * sr)
  const x = new Float32Array(n)
  for (let i = 0; i < n; i++) x[i] = r.gauss()
  band(x, sr, c.lo, c.hi)
  for (let i = 0; i < n; i++) {
    const t = i / sr
    const env = Math.exp(-t / c.decay) * Math.min(1, t / 0.0005)
    x[i] = (x[i] + (c.ring ? 0.8 * Math.sin(2 * Math.PI * c.ring * t) : 0)) * env
  }
  normRms(x)
  const g = dbToGain(c.db)
  for (let i = 0; i < n; i++) x[i] *= g
  return x
}

function tail(s: TailSpec, sr: number, r: ReturnType<typeof rng>) {
  const n = Math.round(s.dur * sr)
  const hi = s.hi ?? 4500
  const hum = s.hum ?? 1000

  // Crackle: Poisson pops with random sizes, plus a little smooth hiss.
  const crackle = new Float32Array(n)
  const pops = Math.round((s.rate ?? 400) * s.dur)
  for (let k = 0; k < pops; k++) {
    const i = Math.floor(r.next() * n)
    crackle[i] += -Math.log(Math.max(r.next(), 1e-9)) * (r.next() < 0.5 ? -1 : 1)
  }
  for (let i = 0; i < n; i++) crackle[i] += 0.16 * r.gauss()
  normRms(band(crackle, sr, 500, hi))

  // Buzzy hum: carrier with a wandering phase, gated by a square wave.
  const buzz = new Float32Array(n)
  let jitter = 0
  for (let i = 0; i < n; i++) {
    const t = i / sr
    jitter += (r.gauss() * 0.6 * 40) / sr
    const gate = 0.6 + 0.4 * Math.sign(Math.sin(2 * Math.PI * 45 * t))
    buzz[i] = Math.sin(2 * Math.PI * hum * t + jitter) * gate + 0.5 * Math.sin(2 * Math.PI * 1.5 * hum * t + jitter)
  }
  normRms(buzz)

  // A thin resonance near 3.75 kHz, and a breath of top-end hiss.
  const reso = new Float32Array(n)
  const air = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    reso[i] = r.gauss()
    air[i] = r.gauss()
  }
  normRms(biquad(reso, sr, 'bandpass', 3750, 18))
  normRms(band(air, sr, 6000, 12000))

  const humG = dbToGain(s.humDb ?? -6)
  const resoG = dbToGain(-14)
  const x = new Float32Array(n)
  for (let i = 0; i < n; i++) x[i] = crackle[i] + humG * buzz[i] + resoG * reso[i]
  biquad(x, sr, 'lowpass', 7500)
  normRms(x)
  for (let i = 0; i < n; i++) x[i] += 0.18 * air[i]
  normRms(x)

  // Level envelope, then the squelch gate: a 10 ms linear close.
  const gate = Math.round(0.01 * sr)
  for (let i = 0; i < n; i++) {
    let e = dbToGain(interp(i / sr, s.levels))
    if (i > n - gate) e *= (n - i) / gate
    x[i] *= e
  }
  return x
}

/** Render a squelch into a mono buffer of samples at `sr`. */
export function renderSquelch(spec: SquelchSpec, sr: number, seed = 1): Float32Array<ArrayBuffer> {
  const r = rng(seed)
  const end = Math.max(...spec.clicks.map((c) => c.at + c.dur), ...spec.tails.map((t) => t.at + t.dur))
  const out = new Float32Array(Math.ceil(end * sr) + 1)
  const add = (at: number, x: Float32Array) => {
    const o = Math.round(at * sr)
    for (let i = 0; i < x.length && o + i < out.length; i++) out[o + i] += x[i]
  }
  for (const c of spec.clicks) add(c.at, click(c, sr, r))
  for (const t of spec.tails) add(t.at, tail(t, sr, r))
  return out
}

// ---------- The sounds ----------

/**
 * The reference "menu open" sound, stretchable. scale < 1 shortens the tail;
 * dark = a more muffled speaker; quiet shifts everything down in dB.
 */
export function openSpec({ scale = 1, dark = false, quiet = 0 } = {}): SquelchSpec {
  const d = 0.57 * scale + 0.013
  return {
    clicks: [
      { at: 0, dur: 0.035, lo: 600, hi: 4500, decay: 0.008, db: -31 - quiet },
      { at: 0.055, dur: 0.03, lo: 1000, hi: 6000, decay: 0.006, ring: 1080, db: -24 - quiet },
    ],
    tails: [
      { at: 0.015, dur: 0.05, levels: [[0, -44 - quiet], [0.05, -46 - quiet]] },
      {
        at: 0.062,
        dur: d,
        hi: dark ? 3000 : 4500,
        levels: [
          [0, -36 - quiet],
          [0.03, -46 - quiet],
          [0.37 * scale, -47 - quiet],
          [0.4 * scale, -57 - quiet],
          [d, -58 - quiet],
        ],
      },
    ],
  }
}

/** One soft key-click with a breath of static: for cycling focus. */
export const tickSpec = (): SquelchSpec => ({
  clicks: [{ at: 0, dur: 0.025, lo: 900, hi: 5000, decay: 0.005, db: -33 }],
  tails: [{ at: 0.008, dur: 0.075, hi: 3800, levels: [[0, -42], [0.03, -49], [0.075, -56]] }],
})

/** Single louder click into a short burst: toggling something on. */
export const keyOnSpec = (): SquelchSpec => ({
  clicks: [{ at: 0, dur: 0.03, lo: 1000, hi: 6000, decay: 0.006, ring: 1080, db: -25 }],
  tails: [{ at: 0.008, dur: 0.18, levels: [[0, -37], [0.03, -46], [0.11, -47], [0.13, -56], [0.18, -58]] }],
})

/** Duller click into a shorter, muffled burst: toggling off. */
export const keyOffSpec = (): SquelchSpec => ({
  clicks: [{ at: 0, dur: 0.035, lo: 600, hi: 3500, decay: 0.008, db: -28 }],
  tails: [{ at: 0.01, dur: 0.13, hi: 2800, hum: 820, levels: [[0, -40], [0.03, -48], [0.08, -50], [0.1, -58], [0.13, -60]] }],
})
