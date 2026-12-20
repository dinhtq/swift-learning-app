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
  { id: 'missions', label: 'Missions', icon: 'crosshair', href: href.missions() },
  { id: 'manual', label: 'Field Manual', icon: 'manual', href: href.lesson(lastLessonId) },
  { id: 'drills', label: 'Drills', icon: 'drills', href: href.drills() },
  { id: 'briefing-room', label: 'Briefing Room', icon: 'briefing', href: href.briefingRoom() },
]
