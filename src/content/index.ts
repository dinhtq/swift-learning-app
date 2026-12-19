import { swiftModule } from './swift'
import { concurrencyModule } from './concurrency'
import { swiftuiModule } from './swiftui'
import { platformModule, capstoneModule } from './platform'
import { patternsModule } from './patterns'
import type { Block, Lesson, Module } from './types'

export const modules: Module[] = [swiftModule, concurrencyModule, swiftuiModule, platformModule, patternsModule, capstoneModule]

export interface FlatLesson extends Lesson {
  moduleId: string
  moduleTitle: string
  index: number
}

export const allLessons: FlatLesson[] = modules.flatMap((m) =>
  m.lessons.map((l) => ({ ...l, moduleId: m.id, moduleTitle: m.title, index: 0 })),
).map((l, i) => ({ ...l, index: i }))

export const allQuizIds = allLessons.flatMap((l) =>
  l.blocks.flatMap((b) => (b.kind === 'quiz' ? [b.id] : [])),
)

/**
 * Short name for each Xcode challenge: module number + lesson letter, so the
 * third lesson of module 1 is "1C". A lesson with several gets "4A1", "4A2"…
 * Keyed by the exercise block itself.
 */
export const challengeCodes = new Map<Block, string>(
  modules.flatMap((m, mi) =>
    m.lessons.flatMap((l, li) => {
      const exercises = l.blocks.filter((b) => b.kind === 'exercise')
      const code = `${mi + 1}${String.fromCharCode(65 + li)}`
      return exercises.map((b, i): [Block, string] => [b, exercises.length > 1 ? `${code}${i + 1}` : code])
    }),
  ),
)
