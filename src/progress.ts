import type { CardMark } from './components/FlashCards'

export interface Progress {
  completed: string[]
  quiz: Record<string, number>
  theme?: 'light' | 'dark'
  navCollapsed?: boolean
  /** Checked Build-track steps, as `missionId:step` keys. */
  build?: string[]
  /** Build missions marked complete. */
  buildMissions?: string[]
  /** The Build mission opened most recently, for "pick up where you left off". */
  buildLast?: string
  /** Flash-card marks by card id. */
  cards?: Record<string, CardMark>
}
