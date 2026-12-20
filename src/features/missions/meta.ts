import { missions, type Mission } from '../../content/build'
import type { IconName } from '../../shell/icons'

/**
 * Presentation data for missions, kept apart from the mission content so
 * either can change alone. A mission with no entry here still shows up,
 * in an "Extra" row with a generic icon.
 */
export interface Phase {
  id: string
  /** Short row label, like the kill count on a streak row. */
  code: string
  name: string
  missions: string[]
}

export const phases: Phase[] = [
  { id: 'recon', code: '01', name: 'Recon', missions: ['adversary-pulse', 'dossier', 'morning-brief'] },
  { id: 'ops', code: '02', name: 'Operations', missions: ['agent-inbox', 'live-wire', 'on-device-brief'] },
  { id: 'endgame', code: '03', name: 'Endgame', missions: ['glanceable', 'command-ipad', 'ship-it'] },
]

const look: Record<string, { codename: string; icon: IconName }> = {
  'adversary-pulse': { codename: 'Pulse', icon: 'radar' },
  dossier: { codename: 'Dossier', icon: 'dossier' },
  'morning-brief': { codename: 'Sitrep', icon: 'clock' },
  'agent-inbox': { codename: 'Overwatch', icon: 'agents' },
  'live-wire': { codename: 'Live Wire', icon: 'signal' },
  'on-device-brief': { codename: 'Blackbox', icon: 'chip' },
  glanceable: { codename: 'Glance', icon: 'widget' },
  'command-ipad': { codename: 'Command', icon: 'tablet' },
  'ship-it': { codename: 'Exfil', icon: 'rocket' },
}

export const missionLook = (m: Mission) => look[m.id] ?? { codename: m.title, icon: 'crosshair' as IconName }

export interface PhaseRow {
  phase: Phase
  missions: Mission[]
}

/** Missions grouped into rows, in phase order, with any unassigned ones last. */
export function missionRows(): PhaseRow[] {
  const byId = new Map(missions.map((m) => [m.id, m]))
  const rows = phases.map((phase) => ({
    phase,
    missions: phase.missions.flatMap((id) => byId.get(id) ?? []),
  }))
  const placed = new Set(phases.flatMap((p) => p.missions))
  const extra = missions.filter((m) => !placed.has(m.id))
  if (extra.length) rows.push({ phase: { id: 'extra', code: '++', name: 'Extra', missions: [] }, missions: extra })
  return rows.filter((r) => r.missions.length > 0)
}

/** Missions in on-screen order, top-left to bottom-right. */
export const orderedMissions = () => missionRows().flatMap((r) => r.missions)
