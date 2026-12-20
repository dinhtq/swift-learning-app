import { describe, expect, it } from 'vitest'
import { gridStep } from './useKeys'

const rows = [['a', 'b', 'c'], ['d', 'e'], ['f', 'g', 'h']]

describe('gridStep', () => {
  it('moves along and wraps between rows with left/right', () => {
    expect(gridStep(rows, 'c', 'ArrowRight')).toBe('d')
    expect(gridStep(rows, 'd', 'ArrowLeft')).toBe('c')
    expect(gridStep(rows, 'h', 'ArrowRight')).toBe('h')
  })
  it('keeps the column with up/down, clamped to short rows', () => {
    expect(gridStep(rows, 'c', 'ArrowDown')).toBe('e')
    expect(gridStep(rows, 'e', 'ArrowDown')).toBe('g')
    expect(gridStep(rows, 'a', 'ArrowUp')).toBe('a')
  })
})
