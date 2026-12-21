import { describe, expect, it } from 'vitest'
import { hasProgress } from './progress'

const empty = { completed: [], quiz: {} }

describe('hasProgress', () => {
  it('is false for a fresh visitor, even with prefs saved', () => {
    expect(hasProgress(empty)).toBe(false)
    expect(hasProgress({ ...empty, sound: true, navCollapsed: true, lastLesson: 'x', build: [], cards: {} })).toBe(false)
  })
  it('is true once anything is done', () => {
    expect(hasProgress({ ...empty, completed: ['a'] })).toBe(true)
    expect(hasProgress({ ...empty, quiz: { q: 1 } })).toBe(true)
    expect(hasProgress({ ...empty, build: ['m:0'] })).toBe(true)
    expect(hasProgress({ ...empty, buildMissions: ['m'] })).toBe(true)
    expect(hasProgress({ ...empty, cards: { c: 'known' } })).toBe(true)
  })
})
