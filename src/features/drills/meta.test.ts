import { describe, expect, it } from 'vitest'
import { decks, subDecks } from '../../content/cards'
import { deckIcon, subDeckIcon } from './meta'

describe('drill meta', () => {
  it('gives every deck and sub-deck its own icon', () => {
    for (const s of subDecks) expect(subDeckIcon(s), s.id).not.toBe('deck')
    for (const d of decks) expect(deckIcon(d), d.id).not.toBe('deck')
  })
})
