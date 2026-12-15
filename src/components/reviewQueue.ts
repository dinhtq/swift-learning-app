import type { FlashCard } from '../content/cards'

/** One appearance of a card in a run. A missed card gets another slot further down. */
export interface Slot {
  /** `cardId#attempt`, unique within a run. */
  key: string
  cardId: string
  /** 0 = first time this run, 1+ = a repeat. */
  attempt: number
  /** Display order, as indices into the card's `options`. */
  options: number[]
}

/** A missed card comes back as the Nth card after the one just answered. */
export const REVIEW_GAP = 5
/** How many times one card can come back in a single run. */
export const MAX_REPEATS = 3

export function shuffled<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const makeSlot = (cardId: string, attempt: number, options: number[]): Slot => ({
  key: `${cardId}#${attempt}`,
  cardId,
  attempt,
  options,
})

/** A fresh run: every card once, each with its options in random order. */
export const buildQueue = (cards: FlashCard[]): Slot[] =>
  cards.map((c) => makeSlot(c.id, 0, shuffled(c.options.map((_, i) => i))))

/**
 * Queue a repeat of the card in `slotKey`, REVIEW_GAP cards later (or last, if the run is nearly over).
 * Returns the same queue if a repeat is already waiting further down, or the card has used its repeats.
 */
export function scheduleReview(
  queue: Slot[],
  slotKey: string,
  options: number[],
  isAnswered: (key: string) => boolean,
): Slot[] {
  const index = queue.findIndex((s) => s.key === slotKey)
  if (index === -1) return queue
  const { cardId } = queue[index]

  if (queue.slice(index + 1).some((s) => s.cardId === cardId && !isAnswered(s.key))) return queue

  const attempt = queue.filter((s) => s.cardId === cardId).length
  if (attempt > MAX_REPEATS) return queue

  const at = Math.min(index + REVIEW_GAP, queue.length)
  return [...queue.slice(0, at), makeSlot(cardId, attempt, options), ...queue.slice(at)]
}
