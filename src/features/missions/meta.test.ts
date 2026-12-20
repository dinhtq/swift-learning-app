import { describe, expect, it } from 'vitest'
import { missions } from '../../content/build'
import { missionRows, phases } from './meta'

describe('mission meta', () => {
  it('places every mission exactly once', () => {
    const shown = missionRows().flatMap((r) => r.missions.map((m) => m.id))
    expect(shown.sort()).toEqual(missions.map((m) => m.id).sort())
  })
  it('only names missions that exist', () => {
    const ids = new Set(missions.map((m) => m.id))
    for (const p of phases) for (const id of p.missions) expect(ids.has(id), id).toBe(true)
  })
})
