import { describe, expect, it } from 'vitest'
import { BAYER4, bayerThreshold, envelope, renderWave, waveLength } from './waveMath'

describe('Bayer dither', () => {
  it('uses every level 0–15 once', () => {
    expect(BAYER4.flat().toSorted((a, b) => a - b)).toEqual([...Array(16).keys()])
  })
  it('thresholds sit strictly inside (0, 1) and tile every 4px', () => {
    for (let y = 0; y < 8; y++)
      for (let x = 0; x < 8; x++) {
        const v = bayerThreshold(x, y)
        expect(v).toBeGreaterThan(0)
        expect(v).toBeLessThan(1)
        expect(v).toBe(bayerThreshold(x + 4, y + 4))
      }
  })
})

describe('waveLength', () => {
  it('stays within 0–1', () => {
    for (let row = 0; row < 300; row++)
      for (const t of [0, 0.7, 13.2, 999]) {
        const v = waveLength(row, t, 3)
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThanOrEqual(1)
      }
  })
  it('is deterministic for a time and seed', () => {
    expect(waveLength(42, 1.5, 7)).toBe(waveLength(42, 1.5, 7))
    expect(waveLength(42, 1.5, 7)).not.toBe(waveLength(42, 1.5, 8))
  })
})

describe('envelope', () => {
  it('peaks at the focus row and never drops below the floor', () => {
    expect(envelope(50, 50, 20)).toBeCloseTo(1)
    expect(envelope(500, 50, 20, 0.1)).toBeCloseTo(0.1)
    expect(envelope(60, 50, 20)).toBeGreaterThan(envelope(80, 50, 20))
  })
})

describe('renderWave', () => {
  const frame = (focusRow: number) => {
    const w = 40
    const h = 200
    const img = { data: new Uint8ClampedArray(w * h * 4), width: w, height: h }
    renderWave(img, { t: 1, focusRow, spread: 20, kick: 0, gain: 1, accent: [245, 154, 35], neutral: [200, 200, 200] })
    const litInRow = (y: number) => Array.from({ length: w }, (_, x) => img.data[(y * w + x) * 4 + 3]).filter(Boolean).length
    return { img, litInRow }
  }
  it('lights more pixels near the focus row than far from it', () => {
    const { litInRow } = frame(100)
    const near = [96, 98, 100, 102, 104].reduce((n, y) => n + litInRow(y), 0)
    const far = [0, 2, 4, 6, 8].reduce((n, y) => n + litInRow(y), 0)
    expect(near).toBeGreaterThan(far)
  })
  it('only writes fully on or fully off pixels (dithered, no gradients)', () => {
    const { img } = frame(100)
    for (let i = 3; i < img.data.length; i += 4) expect([0, 255]).toContain(img.data[i])
  })
})
