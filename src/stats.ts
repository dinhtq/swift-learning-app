import { allLessons } from './content'
import { cards } from './content/cards'
import { allBuildKeys, missionProgress, missions } from './content/build'
import type { Progress } from './progress'
import { rankFor, xpFrom, type Rank } from './rank'

/** Everything the UI shows as a number, derived from progress in one place. */
export interface Stats {
  objectivesDone: number
  objectivesTotal: number
  missionsDone: number
  missionsTotal: number
  lessonsDone: number
  lessonsTotal: number
  cardsKnown: number
  cardsTotal: number
  rank: Rank
}

export function statsFor(p: Progress): Stats {
  const checks = new Set(p.build ?? [])
  const done = new Set(p.buildMissions ?? [])
  const objectivesDone = missions.reduce((n, m) => n + missionProgress(m, checks, done).checked, 0)
  const missionsDone = missions.filter((m) => done.has(m.id)).length
  const lessonIds = new Set(allLessons.map((l) => l.id))
  const lessonsDone = p.completed.filter((id) => lessonIds.has(id)).length
  const cardsKnown = cards.filter((c) => p.cards?.[c.id] === 'known').length
  return {
    objectivesDone,
    objectivesTotal: allBuildKeys.length,
    missionsDone,
    missionsTotal: missions.length,
    lessonsDone,
    lessonsTotal: allLessons.length,
    cardsKnown,
    cardsTotal: cards.length,
    rank: rankFor(xpFrom({ objectives: objectivesDone, missions: missionsDone, lessons: lessonsDone, cardsKnown })),
  }
}
