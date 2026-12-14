import { describe, expect, it } from 'vitest'
import { allLessons } from './index'
import { allBuildKeys, missions } from './build'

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
})
