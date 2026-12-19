import { describe, expect, it } from 'vitest'
import { allLessons } from './index'
import { allBuildKeys, bets, missions } from './build'

describe('build track', () => {
  it('has unique mission ids', () => {
    const ids = missions.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has unique checklist keys', () => {
    expect(new Set(allBuildKeys).size).toBe(allBuildKeys.length)
  })

  it.each(missions.map((m) => [m.id, m] as const))('%s links only to real lessons', (_id, m) => {
    const lessonIds = new Set(allLessons.map((l) => l.id))
    for (const c of m.concepts) expect(lessonIds.has(c.lesson), c.lesson).toBe(true)
    expect(m.build.length).toBeGreaterThan(0)
    expect(m.sketch.trim()).not.toBe('')
    expect(m.polish.trim()).not.toBe('')
  })

  it('points every mission only at real bets', () => {
    const betIds = new Set(bets.map((b) => b.id))
    for (const m of missions) for (const id of m.bets) expect(betIds.has(id), `${m.id} → bet ${id}`).toBe(true)
  })
})
