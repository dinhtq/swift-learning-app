import { describe, expect, it } from 'vitest'
import { missionKeys, missions } from './content/build'
import { statsFor } from './stats'

const empty = { completed: [], quiz: {} }

describe('statsFor', () => {
  it('is all zeros on a fresh start', () => {
    const s = statsFor(empty)
    expect(s.objectivesDone).toBe(0)
    expect(s.rank.level).toBe(1)
  })
  it('counts every objective of a completed mission', () => {
    const m = missions[0]
    const s = statsFor({ ...empty, buildMissions: [m.id] })
    expect(s.missionsDone).toBe(1)
    expect(s.objectivesDone).toBe(missionKeys(m).length)
    expect(s.rank.xp).toBeGreaterThan(statsFor({ ...empty, build: [missionKeys(m)[0]] }).rank.xp)
  })
})
