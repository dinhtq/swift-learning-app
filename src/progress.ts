import type { CardMark } from './components/FlashCards'
import type { SoundCategory } from './sound/sfx'

export interface Progress {
  completed: string[]
  quiz: Record<string, number>
  /** Unused since the app went dark-only; kept so old saved data still parses. */
  theme?: 'light' | 'dark'
  navCollapsed?: boolean
  /** Checked Build-track steps, as `missionId:step` keys. */
  build?: string[]
  /** Build missions marked complete. */
  buildMissions?: string[]
  /** The Build mission opened most recently, for "pick up where you left off". */
  buildLast?: string
  /** Menu sounds on. Local to this device, not synced. */
  sound?: boolean
  /** Sound pack, volume and muted categories. Local to this device, not synced. */
  soundPrefs?: {
    /** A pack id; may name a pack that has since been removed, so check it with isPackId. */
    pack?: string
    volume?: number
    muted?: SoundCategory[]
  }
  /** Last lesson opened in the Field Manual. */
  lastLesson?: string
  /** Flash-card marks by card id. */
  cards?: Record<string, CardMark>
}
