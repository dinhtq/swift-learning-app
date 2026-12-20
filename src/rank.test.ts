import { describe, expect, it } from 'vitest'
import { rankFor, xpForLevel, xpFrom } from './rank'

describe('rank', () => {
  it('starts at level 1 with nothing done', () => {
    const r = rankFor(0)
    expect(r.level).toBe(1)
    expect(r.title).toBe('Recruit')
    expect(r.into).toBe(0)
    expect(r.span).toBe(100)
  })
  it('levels up exactly at the threshold', () => {
    expect(rankFor(xpForLevel(5) - 1).level).toBe(4)
    expect(rankFor(xpForLevel(5)).level).toBe(5)
  })
  it('weights a finished mission above a single objective', () => {
    expect(xpFrom({ objectives: 0, missions: 1, lessons: 0, cardsKnown: 0 })).toBeGreaterThan(
      xpFrom({ objectives: 1, missions: 0, lessons: 0, cardsKnown: 0 }),
    )
  })
  it('keeps progress inside the level within its span', () => {
    for (const xp of [0, 99, 100, 1234, 25000]) {
      const r = rankFor(xp)
      expect(r.into).toBeGreaterThanOrEqual(0)
      expect(r.into).toBeLessThan(r.span)
    }
  })
})
