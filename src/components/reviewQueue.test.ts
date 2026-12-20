import { describe, expect, it } from 'vitest'
import type { FlashCard } from '../content/cards'
import { buildQueue, MAX_REPEATS, REVIEW_GAP, scheduleReview, type Slot } from './reviewQueue'

const deckOf = (n: number): FlashCard[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `c${i}`,
    deck: 'swift',
    subdeck: 'basics',
    front: 'q',
    options: ['a', 'b', 'c'],
    answer: 0,
    back: 'x',
  }))

const order = [2, 0, 1]
const miss = (queue: Slot[], key: string, answered: string[] = []) =>
  scheduleReview(queue, key, order, (k) => answered.includes(k))
const keys = (queue: Slot[]) => queue.map((s) => s.key)

describe('review queue', () => {
  it('starts with every card once, with all its options', () => {
    const q = buildQueue(deckOf(3))
    expect(keys(q)).toEqual(['c0#0', 'c1#0', 'c2#0'])
    for (const s of q) expect([...s.options].sort()).toEqual([0, 1, 2])
  })

  it('brings a missed card back REVIEW_GAP cards later', () => {
    const before = buildQueue(deckOf(10))
    const q = miss(before, 'c0#0')
    expect(q[REVIEW_GAP]).toEqual({ key: 'c0#1', cardId: 'c0', attempt: 1, options: order })
    expect(q).toHaveLength(11)
    expect(before).toHaveLength(10)
  })

  it('keeps consecutive misses in order', () => {
    const q = miss(miss(buildQueue(deckOf(10)), 'c0#0'), 'c1#0')
    expect(keys(q).slice(5, 7)).toEqual(['c0#1', 'c1#1'])
  })

  it('puts the repeat last when the run is nearly over', () => {
    expect(keys(miss(buildQueue(deckOf(10)), 'c8#0')).at(-1)).toBe('c8#1')
    expect(keys(miss(buildQueue(deckOf(10)), 'c9#0')).at(-1)).toBe('c9#1')
  })

  it('does not queue a second copy while one is waiting', () => {
    const q = miss(buildQueue(deckOf(10)), 'c0#0')
    expect(miss(q, 'c0#0', ['c0#0'])).toBe(q)
    // Once that repeat has been answered, missing the card again queues another.
    expect(keys(miss(q, 'c0#0', ['c0#0', 'c0#1']))).toContain('c0#2')
  })

  it('stops after MAX_REPEATS, with unique keys throughout', () => {
    let q = buildQueue(deckOf(10))
    for (let n = 0; n <= MAX_REPEATS; n++) q = miss(q, `c0#${n}`)
    expect(q.filter((s) => s.cardId === 'c0')).toHaveLength(MAX_REPEATS + 1)
    expect(new Set(keys(q)).size).toBe(q.length)
  })

  it('ignores an unknown slot', () => {
    const q = buildQueue(deckOf(3))
    expect(miss(q, 'nope#0')).toBe(q)
  })
})
