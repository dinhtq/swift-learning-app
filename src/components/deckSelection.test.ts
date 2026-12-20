import { describe, expect, it } from 'vitest'
import { cards, subDecks } from '../content/cards'
import {
  allSubDeckIds,
  cardsIn,
  deckStats,
  groupState,
  migrateDecks,
  presetSelection,
  summaryLabel,
  toggleGroup,
  toggleSubDeck,
} from './deckSelection'

describe('deck selection', () => {
  it('counts known and missed cards per sub-deck', () => {
    const optionals = cards.filter((c) => c.subdeck === 'optionals')
    const stats = deckStats(cards, { [optionals[0].id]: 'known', [optionals[1].id]: 'again' })
    expect(stats.optionals).toEqual({ total: optionals.length, known: 1, missed: 1 })
    expect(Object.values(stats).reduce((n, s) => n + s.total, 0)).toBe(cards.length)
  })

  it('toggles one sub-deck on and off, keeping canonical order', () => {
    const on = toggleSubDeck(['concurrency'], 'basics')
    expect(on).toEqual(['basics', 'concurrency'])
    expect(toggleSubDeck(on, 'basics')).toEqual(['concurrency'])
  })

  it('reports and toggles a group as a whole', () => {
    expect(groupState('swiftui', [])).toBe('none')
    expect(groupState('swiftui', ['state-data'])).toBe('some')
    const all = toggleGroup(['basics'], 'swiftui')
    expect(groupState('swiftui', all)).toBe('all')
    expect(all).toContain('basics')
    expect(toggleGroup(all, 'swiftui')).toEqual(['basics'])
    expect(toggleGroup(['state-data'], 'swiftui')).toEqual(['state-data', 'views-layout'])
  })

  it('lists the cards in the selected sub-decks', () => {
    const picked = cardsIn(['basics', 'security'], cards)
    expect(picked.length).toBeGreaterThan(0)
    expect(picked.every((c) => c.subdeck === 'basics' || c.subdeck === 'security')).toBe(true)
  })

  it('builds presets from marks', () => {
    const c = cards.find((x) => x.subdeck === 'security')!
    const stats = deckStats(cards, { [c.id]: 'again' })
    expect(presetSelection('all', stats)).toEqual(allSubDeckIds)
    expect(presetSelection('missed', stats)).toEqual(['security'])
    expect(presetSelection('unknown', stats)).toEqual(allSubDeckIds)
  })

  it('labels the selection', () => {
    expect(summaryLabel([])).toBe('No decks')
    expect(summaryLabel(allSubDeckIds)).toBe('All decks')
    expect(summaryLabel(['optionals', 'concurrency'])).toBe('Optionals + Concurrency')
    expect(summaryLabel(['basics', 'optionals', 'security'])).toBe('3 decks')
  })

  it('migrates old and new saved selections', () => {
    expect(migrateDecks(null)).toEqual(allSubDeckIds)
    expect(migrateDecks({ deck: 'all' })).toEqual(allSubDeckIds)
    expect(migrateDecks({ deck: 'mindset' })).toEqual(
      subDecks.filter((s) => s.group === 'mindset').map((s) => s.id),
    )
    expect(migrateDecks({ decks: ['concurrency', 'nope'] })).toEqual(['concurrency'])
    expect(migrateDecks({ decks: ['nope'] })).toEqual(allSubDeckIds)
  })
})
