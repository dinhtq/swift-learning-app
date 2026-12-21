import { describe, expect, it } from 'vitest'
import { keyOffSpec, keyOnSpec, openSpec, renderSquelch, tickSpec } from './squelch'

const SR = 48000
const peak = (x: Float32Array) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)

describe('renderSquelch', () => {
  it('is deterministic for a seed and varies across seeds', () => {
    const a = renderSquelch(openSpec(), SR, 3)
    expect(renderSquelch(openSpec(), SR, 3)).toEqual(a)
    expect(renderSquelch(openSpec(), SR, 4)).not.toEqual(a)
  })

  it('lasts as long as the menu-open reference (~0.65 s) and scales', () => {
    expect(renderSquelch(openSpec(), SR).length / SR).toBeCloseTo(0.645, 2)
    expect(renderSquelch(openSpec({ scale: 0.5 }), SR).length / SR).toBeLessThan(0.4)
  })

  it('stays well below clipping and is not silent', () => {
    for (const spec of [openSpec(), tickSpec(), keyOnSpec(), keyOffSpec()]) {
      const p = peak(renderSquelch(spec, SR))
      expect(p).toBeGreaterThan(0.01)
      expect(p).toBeLessThan(0.5)
    }
  })

  it('ends on the squelch gate: silent last sample, no fade-out tail', () => {
    const x = renderSquelch(openSpec(), SR)
    expect(Math.abs(x[x.length - 2])).toBeLessThan(1e-3)
    const last20ms = x.subarray(x.length - Math.round(0.03 * SR), x.length - Math.round(0.012 * SR))
    expect(peak(last20ms)).toBeGreaterThan(0.0005)
  })
})
