import { swiftModule } from './swift'
import { swiftuiModule } from './swiftui'
import { platformModule, capstoneModule } from './platform'
import type { Lesson, Module } from './types'

export const modules: Module[] = [swiftModule, swiftuiModule, platformModule, capstoneModule]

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
