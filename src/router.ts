import { allLessons } from './content'
import { missions } from './content/build'

/**
 * Every screen the app can show, parsed from the URL hash. Screens are chosen
 * from this union, so adding one means adding a case here and in App.
 *
 * Old links keep working: `#/build/...`, `#/flash-cards` and `#/<lessonId>`.
 */
export type Route =
  | { kind: 'hub' }
  | { kind: 'missions' }
  | { kind: 'mission'; id: string }
  | { kind: 'briefing-room' }
  | { kind: 'drills' }
  | { kind: 'lesson'; id: string }

export type Section = 'hub' | 'missions' | 'manual' | 'drills' | 'briefing-room'

export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#\/?/, '')
  const [head, sub] = path.split('/')
  if (head === 'home' || head === 'hub') return { kind: 'hub' }
  if (!head || head === 'build' || head === 'missions') {
    if (sub === 'strategy') return { kind: 'briefing-room' }
    if (sub && missions.some((m) => m.id === sub)) return { kind: 'mission', id: sub }
    return { kind: 'missions' }
  }
  if (head === 'briefing-room') return { kind: 'briefing-room' }
  if (head === 'flash-cards' || head === 'drills') return { kind: 'drills' }
  if (allLessons.some((l) => l.id === head)) return { kind: 'lesson', id: head }
  return { kind: 'missions' }
}

export const sectionOf = (r: Route): Section =>
  r.kind === 'mission' ? 'missions' : r.kind === 'lesson' ? 'manual' : r.kind

export const href = {
  hub: () => '#/home',
  missions: () => '#/build',
  mission: (id: string) => `#/build/${id}`,
  briefingRoom: () => '#/build/strategy',
  drills: () => '#/flash-cards',
  lesson: (id: string) => `#/${id}`,
}
