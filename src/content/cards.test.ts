import { describe, expect, it } from 'vitest'
import { allLessons } from './index'
import { cards, decks, subDecks } from './cards'

describe('flash cards', () => {
  it('has unique card ids', () => {
    const ids = cards.map((c) => c.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('every deck has cards and every card has a real deck', () => {
    const deckIds = new Set(decks.map((d) => d.id))
    for (const c of cards) expect(deckIds.has(c.deck), c.id).toBe(true)
    for (const d of decks) expect(cards.some((c) => c.deck === d.id), d.id).toBe(true)
  })

  it('every card sits in a real sub-deck of its own group, and no sub-deck is empty', () => {
    const byId = new Map(subDecks.map((s) => [s.id, s]))
    expect(byId.size).toBe(subDecks.length)
    for (const s of subDecks) {
      expect(decks.some((d) => d.id === s.group), s.id).toBe(true)
      expect(cards.some((c) => c.subdeck === s.id), s.id).toBe(true)
    }
    for (const c of cards) expect(byId.get(c.subdeck)?.group, c.id).toBe(c.deck)
  })

  it.each(cards.map((c) => [c.id, c] as const))('%s is a valid multiple-choice card', (_id, c) => {
    expect(c.front.trim()).not.toBe('')
    expect(c.back.trim()).not.toBe('')
    // Keyboard shortcuts cover 1–4, so cap at four choices.
    expect(c.options.length).toBeGreaterThanOrEqual(2)
    expect(c.options.length).toBeLessThanOrEqual(4)
    expect(new Set(c.options).size).toBe(c.options.length)
    expect(Number.isInteger(c.answer)).toBe(true)
    expect(c.answer).toBeGreaterThanOrEqual(0)
    expect(c.answer).toBeLessThan(c.options.length)
    if (c.lesson) expect(allLessons.some((l) => l.id === c.lesson), c.lesson).toBe(true)
  })
})
