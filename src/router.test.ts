import { describe, expect, it } from 'vitest'
import { allLessons } from './content'
import { missions } from './content/build'
import { href, parseRoute, sectionOf } from './router'

describe('parseRoute', () => {
  it('opens on Mission Select', () => {
    expect(parseRoute('')).toEqual({ kind: 'missions' })
    expect(parseRoute('#/')).toEqual({ kind: 'missions' })
    expect(parseRoute('#/build')).toEqual({ kind: 'missions' })
  })
  it('round-trips every href', () => {
    const m = missions[2]
    const l = allLessons[5]
    expect(parseRoute(href.mission(m.id))).toEqual({ kind: 'mission', id: m.id })
    expect(parseRoute(href.lesson(l.id))).toEqual({ kind: 'lesson', id: l.id })
    expect(parseRoute(href.drills())).toEqual({ kind: 'drills' })
    expect(parseRoute(href.briefingRoom())).toEqual({ kind: 'briefing-room' })
    expect(parseRoute(href.missions())).toEqual({ kind: 'missions' })
    expect(parseRoute(href.hub())).toEqual({ kind: 'hub' })
  })
  it('opens the hub from #/home and #/hub', () => {
    expect(parseRoute('#/home')).toEqual({ kind: 'hub' })
    expect(parseRoute('#/hub')).toEqual({ kind: 'hub' })
  })
  it('falls back to Mission Select for unknown ids', () => {
    expect(parseRoute('#/build/nope')).toEqual({ kind: 'missions' })
    expect(parseRoute('#/nope')).toEqual({ kind: 'missions' })
  })
  it('maps routes to rail sections', () => {
    expect(sectionOf({ kind: 'mission', id: 'x' })).toBe('missions')
    expect(sectionOf({ kind: 'lesson', id: 'x' })).toBe('manual')
    expect(sectionOf({ kind: 'hub' })).toBe('hub')
  })
})
