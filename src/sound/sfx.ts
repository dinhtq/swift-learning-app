/**
 * Menu sounds, synthesised in code: no audio files.
 * Muted until the user turns sound on. A pack is one recipe per sound;
 * add a pack by adding an entry to `packs`.
 */
import { keyOffSpec, keyOnSpec, openSpec, renderSquelch, tickSpec, type SquelchSpec } from './squelch'

export type Sfx = 'move' | 'select' | 'back' | 'check' | 'uncheck' | 'complete' | 'rankup'

export type SoundPackId = 'comms' | 'classic'

/** Groups the user can mute one by one in settings. */
export type SoundCategory = 'navigate' | 'toggle' | 'action' | 'reward'

export const categoryOf: Record<Sfx, SoundCategory> = {
  move: 'navigate',
  check: 'toggle',
  uncheck: 'toggle',
  select: 'action',
  back: 'action',
  complete: 'reward',
  rankup: 'reward',
}

export const categories: { id: SoundCategory; label: string }[] = [
  { id: 'navigate', label: 'Navigate' },
  { id: 'toggle', label: 'Toggles' },
  { id: 'action', label: 'Actions' },
  { id: 'reward', label: 'Rewards' },
]

export interface SoundPrefs {
  enabled: boolean
  pack: SoundPackId
  /** 0–1. */
  volume: number
  muted: SoundCategory[]
}

export const defaultSoundPrefs: SoundPrefs = { enabled: false, pack: 'comms', volume: 0.8, muted: [] }

let prefs: SoundPrefs = defaultSoundPrefs
let ctx: AudioContext | null = null
let master: GainNode | null = null

export function setSoundPrefs(p: SoundPrefs) {
  prefs = { ...p, pack: isPackId(p.pack) ? p.pack : defaultSoundPrefs.pack }
  if (master && ctx) master.gain.setTargetAtTime(prefs.volume, ctx.currentTime, 0.02)
}

function audio(): { a: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  if (!master) {
    master = ctx.createGain()
    master.gain.value = prefs.volume
    master.connect(ctx.destination)
  }
  return { a: ctx, out: master }
}

type Recipe = (a: AudioContext, out: AudioNode) => void

// ---------- Comms Squelch: pre-rendered buffers ----------

/** Shift a spec later in time, to chain two squelches. */
const later = (s: SquelchSpec, dt: number): SquelchSpec => ({
  clicks: s.clicks.map((c) => ({ ...c, at: c.at + dt })),
  tails: s.tails.map((t) => ({ ...t, at: t.at + dt })),
})
const both = (a: SquelchSpec, b: SquelchSpec): SquelchSpec => ({
  clicks: [...a.clicks, ...b.clicks],
  tails: [...a.tails, ...b.tails],
})

const commsSpecs: Record<Sfx, () => SquelchSpec> = {
  move: tickSpec,
  check: keyOnSpec,
  uncheck: keyOffSpec,
  select: () => openSpec({ scale: 0.8 }),
  back: () => openSpec({ scale: 0.45, dark: true, quiet: 2 }),
  complete: () => openSpec({ scale: 1.3 }),
  rankup: () => both(openSpec({ scale: 0.35, quiet: 3 }), later(openSpec({ scale: 1.2 }), 0.32)),
}

/** A few takes of each sound, so repeats don't sound copy-pasted. */
const TAKES = 3
const buffers = new Map<string, AudioBuffer>()

function squelchBuffer(a: AudioContext, s: Sfx, take: number) {
  const key = `${s}:${take}`
  let buf = buffers.get(key)
  if (!buf) {
    const data = renderSquelch(commsSpecs[s](), a.sampleRate, 1 + take * 7919 + s.length)
    buf = a.createBuffer(1, data.length, a.sampleRate)
    buf.copyToChannel(data, 0)
    buffers.set(key, buf)
  }
  return buf
}

const playBuffer = (a: AudioContext, out: AudioNode, buf: AudioBuffer) => {
  const src = a.createBufferSource()
  src.buffer = buf
  src.connect(out)
  src.start()
}

const comms: Record<Sfx, Recipe> = Object.fromEntries(
  (Object.keys(commsSpecs) as Sfx[]).map((s) => [
    s,
    (a: AudioContext, out: AudioNode) => playBuffer(a, out, squelchBuffer(a, s, Math.floor(Math.random() * TAKES))),
  ]),
) as Record<Sfx, Recipe>

/** Render every Comms sound ahead of time, a little at a time, so the first play isn't late. */
function warm() {
  const a = ctx
  if (!a) return
  const jobs = (Object.keys(commsSpecs) as Sfx[]).flatMap((s) => Array.from({ length: TAKES }, (_, t) => [s, t] as const))
  const step = () => {
    const job = jobs.shift()
    if (!job) return
    squelchBuffer(a, job[0], job[1])
    setTimeout(step, 0)
  }
  step()
}

// ---------- Classic: oscillator beeps ----------

interface Tone {
  freq: number
  to?: number
  at?: number
  dur: number
  type?: OscillatorType
  gain?: number
}

function tone(a: AudioContext, out: AudioNode, t: Tone) {
  const start = a.currentTime + (t.at ?? 0)
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = t.type ?? 'square'
  osc.frequency.setValueAtTime(t.freq, start)
  if (t.to) osc.frequency.exponentialRampToValueAtTime(t.to, start + t.dur)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(t.gain ?? 0.05, start + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, start + t.dur)
  osc.connect(g).connect(out)
  osc.start(start)
  osc.stop(start + t.dur + 0.02)
}

function noise(a: AudioContext, out: AudioNode, dur: number, gain = 0.04) {
  const buf = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length)
  const src = a.createBufferSource()
  const filter = a.createBiquadFilter()
  const g = a.createGain()
  src.buffer = buf
  filter.type = 'highpass'
  filter.frequency.value = 2200
  g.gain.value = gain
  src.connect(filter).connect(g).connect(out)
  src.start()
}

const classic: Record<Sfx, Recipe> = {
  move: (a, o) => tone(a, o, { freq: 1800, dur: 0.03, gain: 0.025 }),
  select: (a, o) => {
    tone(a, o, { freq: 900, to: 1400, dur: 0.07, gain: 0.04 })
    noise(a, o, 0.05, 0.02)
  },
  back: (a, o) => tone(a, o, { freq: 700, to: 420, dur: 0.08, gain: 0.035 }),
  check: (a, o) => {
    tone(a, o, { freq: 1200, dur: 0.04, gain: 0.035 })
    tone(a, o, { freq: 1600, dur: 0.05, at: 0.045, gain: 0.035 })
  },
  uncheck: (a, o) => tone(a, o, { freq: 600, dur: 0.05, gain: 0.03 }),
  complete: (a, o) => {
    noise(a, o, 0.4, 0.05)
    ;[220, 330, 440].forEach((f, i) => tone(a, o, { freq: f, dur: 0.5, at: i * 0.09, type: 'sawtooth', gain: 0.03 }))
    tone(a, o, { freq: 880, dur: 0.6, at: 0.3, type: 'triangle', gain: 0.05 })
  },
  rankup: (a, o) =>
    [523, 659, 784, 1046].forEach((f, i) => tone(a, o, { freq: f, dur: 0.22, at: i * 0.1, type: 'triangle', gain: 0.05 })),
}

// ---------- Packs ----------

export const packs: { id: SoundPackId; name: string }[] = [
  { id: 'comms', name: 'Comms' },
  { id: 'classic', name: 'Classic' },
]

const recipes: Record<SoundPackId, Record<Sfx, Recipe>> = { comms, classic }

export const isPackId = (v: unknown): v is SoundPackId => typeof v === 'string' && v in recipes

// ---------- Playing ----------

/** Key-repeat can fire `move` 30×/s; drop repeats closer than this so sounds don't pile up. */
const MIN_GAP_MS = 45
const lastAt: Partial<Record<Sfx, number>> = {}

function fire(pack: SoundPackId, s: Sfx) {
  const now = performance.now()
  if (now - (lastAt[s] ?? 0) < MIN_GAP_MS) return
  lastAt[s] = now
  const au = audio()
  if (!au) return
  if (pack === 'comms' && buffers.size === 0) warm()
  recipes[pack][s](au.a, au.out)
}

type SfxListener = (s: Sfx) => void
const listeners = new Set<SfxListener>()

/** Subscribe to every `play()` call, sound on or off (visuals can react to it). Returns an unsubscribe. */
export function onSfx(fn: SfxListener): () => void {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export function play(s: Sfx) {
  listeners.forEach((fn) => fn(s))
  if (!prefs.enabled || prefs.volume <= 0 || prefs.muted.includes(categoryOf[s])) return
  fire(prefs.pack, s)
}

/** Play a sound from any pack, ignoring the on/off and category switches (volume still applies). */
export function preview(pack: SoundPackId, s: Sfx = 'move') {
  fire(pack, s)
}
