import { describe, expect, it } from 'vitest'
import { allLessons, challengeCodes, modules } from './index'

const quizzes = allLessons.flatMap((l) =>
  l.blocks.flatMap((b) => (b.kind === 'quiz' ? [{ lesson: l.id, ...b }] : [])),
)
const exercises = allLessons.flatMap((l) =>
  l.blocks.flatMap((b) => (b.kind === 'exercise' ? [{ lesson: l.id, ...b }] : [])),
)

// Progress is saved by lesson id and quiz id, so duplicates would collide.
describe('ids', () => {
  it('has unique lesson ids', () => {
    const ids = allLessons.map((l) => l.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })

  it('has unique quiz ids', () => {
    const ids = quizzes.map((q) => q.id)
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([])
  })

  it('has unique module ids', () => {
    const ids = modules.map((m) => m.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
})

describe('lessons', () => {
  it.each(allLessons.map((l) => [l.id, l] as const))('%s has a title, summary and content', (_id, l) => {
    expect(l.title.trim()).not.toBe('')
    expect(l.summary.trim()).not.toBe('')
    expect(l.minutes).toBeGreaterThan(0)
    expect(l.blocks.length).toBeGreaterThan(0)
  })
})

describe('quizzes', () => {
  it.each(quizzes.map((q) => [q.id, q] as const))('%s has a valid answer', (_id, q) => {
    expect(q.options.length).toBeGreaterThanOrEqual(2)
    expect(Number.isInteger(q.answer)).toBe(true)
    expect(q.answer).toBeGreaterThanOrEqual(0)
    expect(q.answer).toBeLessThan(q.options.length)
    expect(new Set(q.options).size).toBe(q.options.length)
    expect(q.explain.trim()).not.toBe('')
  })
})

describe('exercises', () => {
  it.each(exercises.map((e) => [`${e.lesson}: ${e.title}`, e] as const))('%s has steps', (_name, e) => {
    expect(e.steps.length).toBeGreaterThan(0)
    for (const step of e.steps) expect(step.trim()).not.toBe('')
  })

  it.each(exercises.map((e) => [`${e.lesson}: ${e.title}`, e] as const))('%s has tests or says why not', (_name, e) => {
    expect((e.tests ?? e.testNote)?.trim()).toBeTruthy()
  })
})

// Every Swift-language comparison offers a Go version (SwiftUI ones compare to React only).
describe('go comparisons', () => {
  const swiftCompares = modules
    .find((m) => m.id === 'swift')!
    .lessons.flatMap((l) => l.blocks.flatMap((b) => (b.kind === 'compare' ? [{ lesson: l.id, ...b }] : [])))

  it.each(swiftCompares.map((c, i) => [`${c.lesson} #${i}`, c] as const))('%s has a Go snippet and note', (_n, c) => {
    expect(c.go?.trim()).toBeTruthy()
    expect(c.goNote?.trim()).toBeTruthy()
  })
})

// The concurrency module's comparisons also offer Go, except the SwiftUI one (React only).
describe('concurrency go comparisons', () => {
  const compares = modules
    .find((m) => m.id === 'concurrency')!
    .lessons.flatMap((l) => l.blocks.flatMap((b) => (b.kind === 'compare' ? [{ lesson: l.id, ...b }] : [])))
    .filter((c) => c.tsLang !== 'tsx')

  it.each(compares.map((c, i) => [`${c.lesson} #${i}`, c] as const))('%s has a Go snippet and note', (_n, c) => {
    expect(c.go?.trim()).toBeTruthy()
    expect(c.goNote?.trim()).toBeTruthy()
  })
})

// Guards the "only practice what has been taught" ordering in the Swift module.
describe('teaching order', () => {
  const order = modules.find((m) => m.id === 'swift')!.lessons.map((l) => l.id)
  const before = (a: string, b: string) => order.indexOf(a) < order.indexOf(b)

  it('teaches functions before optionals, which uses guard', () => {
    expect(before('functions', 'optionals')).toBe(true)
  })
  it('teaches control flow before optionals', () => {
    expect(before('control-flow', 'optionals')).toBe(true)
  })
  it('teaches error handling before protocols (Codable decoding uses try)', () => {
    expect(before('errors', 'protocols')).toBe(true)
  })
})

// Concurrency is its own module, taught after the language and before SwiftUI (which uses .task).
describe('concurrency module order', () => {
  const order = allLessons.map((l) => l.id)
  const before = (a: string, b: string) => order.indexOf(a) < order.indexOf(b)

  it('teaches closures before concurrency', () => {
    expect(before('functions-closures', 'concurrency')).toBe(true)
  })
  it('teaches the models lesson before async/await, then actors', () => {
    expect(before('concurrency-models', 'concurrency')).toBe(true)
    expect(before('concurrency', 'actors')).toBe(true)
  })
  it('teaches concurrency before SwiftUI, which relies on .task', () => {
    expect(before('concurrency-swiftui', 'views')).toBe(true)
  })
})

describe('challenge codes', () => {
  it('names every exercise once', () => {
    expect(challengeCodes.size).toBe(exercises.length)
    expect(new Set(challengeCodes.values()).size).toBe(exercises.length)
  })

  it('uses module number and lesson letter', () => {
    const controlFlow = allLessons.find((l) => l.id === 'control-flow')!
    expect(controlFlow.blocks.flatMap((b) => challengeCodes.get(b) ?? [])).toEqual(['1C'])
  })
})
