import { describe, expect, it } from 'vitest'
import { splitPrompt } from './splitPrompt'
import { cards } from '../content/cards'

describe('splitPrompt', () => {
  it('pulls a leading statement out of the question', () => {
    expect(splitPrompt('`let name: String? = "Json"` — what type is `name?.count`?')).toEqual({
      code: 'let name: String? = "Json"',
      text: 'What type is `name?.count`?',
    })
  })

  it('leaves short or mid-sentence code inline', () => {
    expect(splitPrompt('`let` vs `var` — which should be your default?')).toBeNull()
    expect(splitPrompt('Why is `value!` a code smell?')).toBeNull()
    expect(splitPrompt('How does `var a: [String] = []` differ from `var b`?')).toBeNull()
  })

  it('splits the existing optional-unwrapping cards', () => {
    const split = cards.filter((c) => splitPrompt(c.front))
    expect(split.length).toBeGreaterThanOrEqual(3)
  })
})
