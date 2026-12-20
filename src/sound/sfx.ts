/**
 * Menu sounds, synthesised with the Web Audio API: no audio files.
 * Muted until the user turns sound on. Add a sound by adding a recipe.
 */
export type Sfx = 'move' | 'select' | 'back' | 'check' | 'uncheck' | 'complete' | 'rankup'

let enabled = false
let ctx: AudioContext | null = null

export function setSoundEnabled(on: boolean) {
  enabled = on
}

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null
  ctx ??= new AudioContext()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

interface Tone {
  freq: number
  to?: number
  at?: number
  dur: number
  type?: OscillatorType
  gain?: number
}

function tone(a: AudioContext, t: Tone) {
  const start = a.currentTime + (t.at ?? 0)
  const osc = a.createOscillator()
  const g = a.createGain()
  osc.type = t.type ?? 'square'
  osc.frequency.setValueAtTime(t.freq, start)
  if (t.to) osc.frequency.exponentialRampToValueAtTime(t.to, start + t.dur)
  g.gain.setValueAtTime(0.0001, start)
  g.gain.exponentialRampToValueAtTime(t.gain ?? 0.05, start + 0.005)
  g.gain.exponentialRampToValueAtTime(0.0001, start + t.dur)
  osc.connect(g).connect(a.destination)
  osc.start(start)
  osc.stop(start + t.dur + 0.02)
}

function noise(a: AudioContext, dur: number, gain = 0.04, at = 0) {
  const start = a.currentTime + at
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
  src.connect(filter).connect(g).connect(a.destination)
  src.start(start)
}

const recipes: Record<Sfx, (a: AudioContext) => void> = {
  move: (a) => tone(a, { freq: 1800, dur: 0.03, gain: 0.025 }),
  select: (a) => {
    tone(a, { freq: 900, to: 1400, dur: 0.07, gain: 0.04 })
    noise(a, 0.05, 0.02)
  },
  back: (a) => tone(a, { freq: 700, to: 420, dur: 0.08, gain: 0.035 }),
  check: (a) => {
    tone(a, { freq: 1200, dur: 0.04, gain: 0.035 })
    tone(a, { freq: 1600, dur: 0.05, at: 0.045, gain: 0.035 })
  },
  uncheck: (a) => tone(a, { freq: 600, dur: 0.05, gain: 0.03 }),
  complete: (a) => {
    noise(a, 0.4, 0.05)
    ;[220, 330, 440].forEach((f, i) => tone(a, { freq: f, dur: 0.5, at: i * 0.09, type: 'sawtooth', gain: 0.03 }))
    tone(a, { freq: 880, dur: 0.6, at: 0.3, type: 'triangle', gain: 0.05 })
  },
  rankup: (a) => [523, 659, 784, 1046].forEach((f, i) => tone(a, { freq: f, dur: 0.22, at: i * 0.1, type: 'triangle', gain: 0.05 })),
}

export function play(s: Sfx) {
  if (!enabled) return
  const a = audio()
  if (a) recipes[s](a)
}
