import { href, type Section } from '../router'
import type { IconName } from './icons'

export interface RailItem {
  id: Section
  label: string
  icon: IconName
  href: string
}

/** The rail, top to bottom. Add a section here and it shows up in the rail and the phone tab bar. */
export const railItems = (lastLessonId: string): RailItem[] => [
  { id: 'hub', label: 'Home', icon: 'home', href: href.hub() },
  { id: 'missions', label: 'Missions', icon: 'crosshair', href: href.missions() },
  { id: 'manual', label: 'Field Manual', icon: 'manual', href: href.lesson(lastLessonId) },
  { id: 'drills', label: 'Drills', icon: 'drills', href: href.drills() },
  { id: 'briefing-room', label: 'Briefing Room', icon: 'briefing', href: href.briefingRoom() },
]

/** The item `step` places away from `current`, wrapping at both ends (Q/E bumpers). */
export function cycleSection<T extends { id: string }>(items: T[], current: string, step: 1 | -1): T {
  const i = Math.max(0, items.findIndex((it) => it.id === current))
  return items[(i + step + items.length) % items.length]
}

/** Menu index tag, MW-style: 0 → "01.00". */
export const menuIndex = (i: number) => `${String(i + 1).padStart(2, '0')}.00`
