import { describe, expect, it } from 'vitest'
import type { FlashCard } from '../content/cards'
import { freshRun, restoreRun, type SavedRun } from './savedRun'

const card = (id: string): FlashCard => ({
  id,
  deck: 'swift',
  front: 'q',
  options: ['a', 'b'],
  answer: 0,
  back: 'x',
})
const three = ['a', 'b', 'c'].map(card)
/** Left on card b, having answered card a. */
const onB = (): SavedRun => ({
  ...freshRun(three),
  picked: { 'a#0': 0 },
  flipped: ['a#0'],
  active: 1,
  activeKey: 'b#0',
})

describe('saved flash-card run', () => {
  it('starts fresh when nothing usable is saved', () => {
    expect(restoreRun(null, three).active).toBe(0)
    expect(restoreRun({}, three).queue).toHaveLength(3)
  })

  it('returns to the same card with the same answers', () => {
    const saved = onB()
    expect(restoreRun(saved, three)).toEqual(saved)
  })

  it('adds new cards to the end without moving your place', () => {
    const run = restoreRun(onB(), [card('new'), ...three])
    expect(run.queue.map((s) => s.cardId)).toEqual(['a', 'b', 'c', 'new'])
    expect(run.activeKey).toBe('b#0')
  })

  it('keeps your place when an earlier card is removed', () => {
    const run = restoreRun(onB(), three.slice(1))
    expect(run.active).toBe(0)
    expect(run.activeKey).toBe('b#0')
    expect(run.picked).toEqual({})
  })

  it('goes from the summary card to the first new card', () => {
    const done = { ...onB(), active: 3, activeKey: null }
    expect(restoreRun(done, three).activeKey).toBeNull()
    expect(restoreRun(done, [...three, card('new')]).activeKey).toBe('new#0')
  })
})
