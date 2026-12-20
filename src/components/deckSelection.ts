import { decks, subDecks, type DeckId, type FlashCard, type SubDeckId } from '../content/cards'
import type { CardMark } from './FlashCards'

export const allSubDeckIds: SubDeckId[] = subDecks.map((s) => s.id)
const idsOf = (group: DeckId) => subDecks.filter((s) => s.group === group).map((s) => s.id)

export interface DeckStats {
  total: number
  known: number
  /** Cards you last got wrong. */
  missed: number
}

/** Cards, known and missed per sub-deck, from the saved marks. */
export function deckStats(cards: FlashCard[], marks: Record<string, CardMark>): Record<SubDeckId, DeckStats> {
  const stats = Object.fromEntries(allSubDeckIds.map((id) => [id, { total: 0, known: 0, missed: 0 }])) as Record<
    SubDeckId,
    DeckStats
  >
  for (const c of cards) {
    const s = stats[c.subdeck]
    if (!s) continue
    s.total++
    if (marks[c.id] === 'known') s.known++
    else if (marks[c.id] === 'again') s.missed++
  }
  return stats
}

/** `some` is the half-ticked state of a group's select-all checkbox. */
export function groupState(group: DeckId, selected: SubDeckId[]): 'none' | 'some' | 'all' {
  const ids = idsOf(group)
  const n = ids.filter((id) => selected.includes(id)).length
  return n === 0 ? 'none' : n === ids.length ? 'all' : 'some'
}

export const toggleSubDeck = (selected: SubDeckId[], id: SubDeckId): SubDeckId[] =>
  selected.includes(id) ? selected.filter((s) => s !== id) : allSubDeckIds.filter((s) => s === id || selected.includes(s))

/** A group with everything ticked clears; otherwise it fills. Other groups are untouched. */
export function toggleGroup(selected: SubDeckId[], group: DeckId): SubDeckId[] {
  const ids = idsOf(group)
  return groupState(group, selected) === 'all'
    ? selected.filter((id) => !ids.includes(id))
    : allSubDeckIds.filter((id) => ids.includes(id) || selected.includes(id))
}

export const cardsIn = (selected: SubDeckId[], cards: FlashCard[]) =>
  cards.filter((c) => selected.includes(c.subdeck))

export type Preset = 'all' | 'unknown' | 'missed'

/** Sub-decks a preset ticks: everything, decks with unmastered cards, or decks with missed cards. */
export function presetSelection(preset: Preset, stats: Record<SubDeckId, DeckStats>): SubDeckId[] {
  if (preset === 'all') return allSubDeckIds
  return allSubDeckIds.filter((id) => (preset === 'unknown' ? stats[id].known < stats[id].total : stats[id].missed > 0))
}

/** "All decks", "Optionals + Concurrency", or "3 decks". */
export function summaryLabel(selected: SubDeckId[]): string {
  if (selected.length === 0) return 'No decks'
  if (selected.length === allSubDeckIds.length) return 'All decks'
  if (selected.length <= 2) return subDecks.filter((s) => selected.includes(s.id)).map((s) => s.title).join(' + ')
  return `${selected.length} decks`
}

/**
 * Decks to run for an older saved run, which stored a single `deck`
 * (`all` or a group id). Falls back to every sub-deck.
 */
export function migrateDecks(saved: { decks?: unknown; deck?: unknown } | null): SubDeckId[] {
  const valid = new Set<string>(allSubDeckIds)
  if (Array.isArray(saved?.decks)) {
    const ids = saved.decks.filter((d): d is SubDeckId => typeof d === 'string' && valid.has(d))
    if (ids.length) return allSubDeckIds.filter((id) => ids.includes(id))
  }
  const legacy = saved?.deck
  if (typeof legacy === 'string' && decks.some((d) => d.id === legacy)) return idsOf(legacy as DeckId)
  return allSubDeckIds
}
