import type { Mission, MissionProgress } from '../../content/build'

/** How a mission reads in the menu. "Classified" is only a look: it never blocks opening. */
export type Look = 'complete' | 'active' | 'ready' | 'classified'

export function lookOf(m: Mission, p: MissionProgress, resume: Mission | undefined, order: Mission[]): Look {
  if (p.status === 'done') return 'complete'
  if (p.status === 'active') return 'active'
  if (!resume || m === resume) return 'ready'
  return order.indexOf(m) > order.indexOf(resume) ? 'classified' : 'ready'
}

export const lookLabel: Record<Look, string> = {
  complete: 'Complete',
  active: 'Active',
  ready: 'Ready',
  classified: 'Classified',
}

export const deployLabel: Record<Look, string> = {
  complete: 'Review',
  active: 'Continue',
  ready: 'Deploy',
  classified: 'Deploy anyway',
}
