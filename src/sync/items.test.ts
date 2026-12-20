import { describe, expect, it } from 'vitest'
import type { Progress } from '../progress'
import {
  applyItems,
  diffProgress,
  emptyState,
  itemId,
  markPushed,
  mergeRemote,
  recordChanges,
  stampUnsynced,
  type Item,
} from './items'

const base: Progress = { completed: [], quiz: {} }
const item = (kind: Item['kind'], key: string, updatedAt: number, extra: Partial<Item> = {}): Item => ({
  kind,
  key,
  value: null,
  deleted: false,
  updatedAt,
  ...extra,
})

describe('diffProgress', () => {
  it('emits an item for everything added', () => {
    const next: Progress = {
      completed: ['l1'],
      quiz: { q1: 2 },
      build: ['m:1'],
      buildMissions: ['m'],
      buildLast: 'm',
      cards: { c1: 'known' },
    }
    const out = diffProgress(base, next, 10)
    expect(out.map((i) => itemId(i.kind, i.key)).sort()).toEqual(
      ['build_mission:m', 'build_step:m:1', 'card:c1', 'lesson:l1', 'pref:buildLast', 'quiz:q1'].sort(),
    )
    expect(out.every((i) => i.updatedAt === 10 && !i.deleted)).toBe(true)
    expect(out.find((i) => i.kind === 'quiz')?.value).toBe(2)
  })

  it('emits a tombstone for what was removed, including by reset-all', () => {
    const prev: Progress = { completed: ['l1', 'l2'], quiz: { q1: 0 } }
    const out = diffProgress(prev, { completed: [], quiz: {} }, 5)
    expect(out).toHaveLength(3)
    expect(out.every((i) => i.deleted && i.value === null)).toBe(true)
  })

  it('emits a live item when a value changes, and nothing for display prefs', () => {
    expect(diffProgress({ ...base, cards: { c: 'again' } }, { ...base, cards: { c: 'known' } }, 1)).toHaveLength(1)
    expect(diffProgress(base, { ...base, theme: 'dark', navCollapsed: true }, 1)).toEqual([])
  })
})

describe('applyItems', () => {
  it('adds, updates and removes items', () => {
    const p = applyItems(base, [item('lesson', 'l1', 1), item('quiz', 'q1', 1, { value: 3 }), item('card', 'c', 1, { value: 'known' })])
    expect(p.completed).toEqual(['l1'])
    expect(p.quiz).toEqual({ q1: 3 })
    expect(p.cards).toEqual({ c: 'known' })
    const gone = applyItems(p, [item('lesson', 'l1', 2, { deleted: true }), item('quiz', 'q1', 2, { deleted: true })])
    expect(gone.completed).toEqual([])
    expect(gone.quiz).toEqual({})
  })

  it('returns the same object when applying changes nothing', () => {
    const items = [item('lesson', 'l1', 1), item('build_step', 'm:1', 1)]
    const once = applyItems(base, items)
    expect(applyItems(once, items)).toBe(once)
    expect(applyItems(base, [item('lesson', 'x', 1, { deleted: true })])).toBe(base)
  })

  it('ignores malformed values and leaves display prefs alone', () => {
    const p: Progress = { ...base, theme: 'dark', navCollapsed: true }
    expect(applyItems(p, [item('quiz', 'q', 1, { value: 'two' }), item('card', 'c', 1, { value: 'maybe' })])).toBe(p)
    expect(applyItems(p, [item('lesson', 'l', 1)])).toMatchObject({ theme: 'dark', navCollapsed: true })
  })
})

describe('recordChanges', () => {
  it('queues a change and remembers it as the latest known state', () => {
    const s = recordChanges(emptyState(), [item('lesson', 'l1', 5)])
    expect(s.outbox['lesson:l1'].updatedAt).toBe(5)
    expect(s.meta['lesson:l1'].t).toBe(5)
  })

  it('keeps only the newest change per item', () => {
    let s = recordChanges(emptyState(), [item('lesson', 'l1', 5)])
    s = recordChanges(s, [item('lesson', 'l1', 9, { deleted: true })])
    expect(Object.keys(s.outbox)).toEqual(['lesson:l1'])
    expect(s.outbox['lesson:l1'].deleted).toBe(true)
  })

  it('skips a change that matches what is already known', () => {
    const s = recordChanges(emptyState(), [item('lesson', 'l1', 5)])
    expect(recordChanges(s, [item('lesson', 'l1', 9)])).toEqual(s)
  })
})

describe('mergeRemote', () => {
  it('applies a newer remote item and drops our older pending one', () => {
    const local = recordChanges(emptyState(), [item('lesson', 'l1', 5)])
    const { state, apply } = mergeRemote(local, [item('lesson', 'l1', 8, { deleted: true })])
    expect(apply).toHaveLength(1)
    expect(state.outbox['lesson:l1']).toBeUndefined()
    expect(state.cursor).toBe(8)
  })

  it('keeps the local side when it is newer, or on a tie', () => {
    const local = recordChanges(emptyState(), [item('lesson', 'l1', 9)])
    expect(mergeRemote(local, [item('lesson', 'l1', 4, { deleted: true })]).apply).toEqual([])
    expect(mergeRemote(local, [item('lesson', 'l1', 9, { deleted: true })]).apply).toEqual([])
    expect(mergeRemote(local, [item('lesson', 'l1', 4)]).state.outbox['lesson:l1']).toBeDefined()
  })

  it('a newer tombstone beats an older add, and a newer add beats an older tombstone', () => {
    const added = recordChanges(emptyState(), [item('lesson', 'l1', 5)])
    expect(mergeRemote(added, [item('lesson', 'l1', 6, { deleted: true })]).apply).toHaveLength(1)
    const removed = recordChanges(emptyState(), [item('lesson', 'l1', 5, { deleted: true })])
    expect(mergeRemote(removed, [item('lesson', 'l1', 6)]).apply).toHaveLength(1)
    expect(mergeRemote(removed, [item('lesson', 'l1', 4)]).apply).toEqual([])
  })

  it('takes unknown remote items and advances the cursor to the newest', () => {
    const { state, apply } = mergeRemote(emptyState(), [item('lesson', 'a', 3), item('lesson', 'b', 7)])
    expect(apply).toHaveLength(2)
    expect(state.cursor).toBe(7)
  })

  it('does not echo an applied remote change back to the outbox', () => {
    const remote = [item('quiz', 'q', 8, { value: 2 })]
    const { state, apply } = mergeRemote(emptyState(), remote)
    const next = applyItems(base, apply)
    const echoed = recordChanges(state, diffProgress(base, next, 99))
    expect(echoed.outbox).toEqual({})
  })
})

describe('first sign-in', () => {
  it('stamps and queues local progress that predates sync, once', () => {
    const p: Progress = { completed: ['l1'], quiz: { q1: 1 } }
    const s = stampUnsynced(emptyState(), p, 100)
    expect(Object.keys(s.outbox).sort()).toEqual(['lesson:l1', 'quiz:q1'])
    expect(stampUnsynced(s, p, 200)).toBe(s)
  })

  it('unions local-only and remote-only items without wiping either side', () => {
    const local: Progress = { completed: ['mine'], quiz: {} }
    const s = stampUnsynced(emptyState(), local, 100)
    const { state, apply } = mergeRemote(s, [item('lesson', 'theirs', 50)])
    const merged = applyItems(local, apply)
    expect(merged.completed.sort()).toEqual(['mine', 'theirs'])
    expect(state.outbox['lesson:mine']).toBeDefined()
  })

  it('local wins over an older remote tombstone for progress that predates sync', () => {
    const local: Progress = { completed: ['l1'], quiz: {} }
    const s = stampUnsynced(emptyState(), local, 100)
    expect(mergeRemote(s, [item('lesson', 'l1', 50, { deleted: true })]).apply).toEqual([])
  })
})

describe('markPushed', () => {
  it('clears pushed items but keeps ones changed during the upload', () => {
    let s = recordChanges(emptyState(), [item('lesson', 'a', 1), item('lesson', 'b', 1)])
    const pushed = Object.values(s.outbox)
    s = recordChanges(s, [item('lesson', 'b', 2, { deleted: true })])
    const after = markPushed(s, pushed)
    expect(Object.keys(after.outbox)).toEqual(['lesson:b'])
    expect(after.outbox['lesson:b'].deleted).toBe(true)
  })
})
