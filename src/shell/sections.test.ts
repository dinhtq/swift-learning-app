import { describe, expect, it } from 'vitest'
import { cycleSection, menuIndex, railItems } from './sections'

const items = railItems('x')

describe('cycleSection', () => {
  it('steps forward and back', () => {
    expect(cycleSection(items, 'missions', 1).id).toBe('manual')
    expect(cycleSection(items, 'drills', -1).id).toBe('manual')
  })
  it('wraps both ways', () => {
    expect(cycleSection(items, 'briefing-room', 1).id).toBe('missions')
    expect(cycleSection(items, 'missions', -1).id).toBe('briefing-room')
  })
  it('treats an unknown id as the first item', () => {
    expect(cycleSection(items, 'nope', 1).id).toBe('manual')
  })
})

describe('menuIndex', () => {
  it('pads to MW-style tags', () => {
    expect(menuIndex(0)).toBe('01.00')
    expect(menuIndex(11)).toBe('12.00')
  })
})
