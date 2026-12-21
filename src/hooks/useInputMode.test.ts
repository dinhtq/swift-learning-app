import { describe, expect, it } from 'vitest'
import { modeFor } from './useInputMode'

describe('modeFor', () => {
  it('switches to keyboard on a real key', () => {
    expect(modeFor({ type: 'keydown', key: 'ArrowDown' })).toBe('keyboard')
    expect(modeFor({ type: 'keydown', key: 'q' })).toBe('keyboard')
  })
  it('ignores modifier-only presses', () => {
    expect(modeFor({ type: 'keydown', key: 'Meta' })).toBeNull()
    expect(modeFor({ type: 'keydown', key: 'Shift' })).toBeNull()
  })
  it('switches to pointer on real mouse movement or a click', () => {
    expect(modeFor({ type: 'pointermove', pointerType: 'mouse', movementX: 5, movementY: 0 })).toBe('pointer')
    expect(modeFor({ type: 'pointerdown', pointerType: 'mouse' })).toBe('pointer')
  })
  it('ignores jitter and touch', () => {
    expect(modeFor({ type: 'pointermove', pointerType: 'mouse', movementX: 1, movementY: 0 })).toBeNull()
    expect(modeFor({ type: 'pointerdown', pointerType: 'touch' })).toBeNull()
  })
})
