import type { Deck, SubDeck } from '../../content/cards'
import type { IconName } from '../../shell/icons'

/**
 * Presentation for decks, kept apart from the card content. A deck missing
 * here still works, with a generic icon.
 */
const subDeckIcons: Record<string, IconName> = {
  basics: 'glyph',
  optionals: 'question',
  'structs-classes': 'cube',
  'enums-protocols': 'branch',
  concurrency: 'bolt',
  'state-data': 'cycle',
  'views-layout': 'layout',
  'runtime-shipping': 'rocket',
  security: 'shield',
  'ux-real-world': 'target',
}

const deckIcons: Record<string, IconName> = {
  swift: 'bolt',
  swiftui: 'layout',
  mindset: 'shield',
}

export const subDeckIcon = (s: Pick<SubDeck, 'id'>): IconName => subDeckIcons[s.id] ?? 'deck'
export const deckIcon = (d: Pick<Deck, 'id'>): IconName => deckIcons[d.id] ?? 'deck'
