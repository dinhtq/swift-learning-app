import { describe, expect, it } from 'vitest'
import { allLessons } from './index'
import { allBuildKeys, bets, missionKeys, missionProgress, missions, parseBuildRoute, resumeMission } from './build'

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

  it('parses build routes', () => {
    expect(parseBuildRoute('#/build').kind).toBe('missions')
    expect(parseBuildRoute('#/build/strategy').kind).toBe('strategy')
    const r = parseBuildRoute(`#/build/${missions[3].id}`)
    expect(r.kind === 'mission' && r.mission.id).toBe(missions[3].id)
    expect(parseBuildRoute('#/build/not-a-mission').kind).toBe('missions')
  })

  it('reports mission progress', () => {
    const m = missions[0]
    const keys = missionKeys(m)
    expect(missionProgress(m, new Set(), new Set()).status).toBe('todo')
    expect(missionProgress(m, new Set([keys[0]]), new Set())).toEqual({ checked: 1, total: keys.length, status: 'active' })
    // Checking every step doesn't complete a mission; marking it does.
    expect(missionProgress(m, new Set(keys), new Set()).status).toBe('active')
    expect(missionProgress(m, new Set(), new Set([m.id]))).toEqual({ checked: keys.length, total: keys.length, status: 'done' })
  })

  it('resumes where you left off', () => {
    const status = (done: string[], active: string[] = []) => (m: (typeof missions)[number]) =>
      done.includes(m.id) ? 'done' : active.includes(m.id) ? 'active' : 'todo'
    const [a, b, , d, e] = missions.map((m) => m.id)
    expect(resumeMission(status([]))).toBe(missions[0])
    expect(resumeMission(status([]), e)).toBe(missions[4])
    // Last one finished: go to a mission already in progress before an untouched one.
    expect(resumeMission(status([a], [d]), a)).toBe(missions[3])
    expect(resumeMission(status([a]), a)).toBe(missions[1])
    expect(resumeMission(status([a, b]), b)).toBe(missions[2])
    expect(resumeMission(status(missions.map((m) => m.id)))).toBeUndefined()
  })
})
