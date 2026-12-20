/**
 * Rank and XP, derived from progress counts. Pure: no storage, no React.
 * Tune the weights or the curve here and every screen follows.
 */
export interface XpCounts {
  objectives: number
  missions: number
  lessons: number
  cardsKnown: number
}

export const XP_WEIGHTS: Record<keyof XpCounts, number> = {
  objectives: 100,
  missions: 500,
  lessons: 150,
  cardsKnown: 25,
}

export const xpFrom = (c: XpCounts) =>
  (Object.keys(XP_WEIGHTS) as (keyof XpCounts)[]).reduce((sum, k) => sum + c[k] * XP_WEIGHTS[k], 0)

/** Total XP needed to reach a level. Level 1 is free; each level costs 100 more than the last. */
export const xpForLevel = (level: number) => 50 * (level - 1) * level

const TITLES = ['Recruit', 'Private', 'Specialist', 'Corporal', 'Sergeant', 'Staff Sergeant', 'Lieutenant', 'Captain', 'Major', 'Colonel', 'Commander']

export interface Rank {
  level: number
  title: string
  xp: number
  /** XP earned inside the current level. */
  into: number
  /** XP the current level spans. */
  span: number
}

export function rankFor(xp: number): Rank {
  let level = 1
  while (xp >= xpForLevel(level + 1)) level++
  const floor = xpForLevel(level)
  return {
    level,
    title: TITLES[Math.min(TITLES.length - 1, Math.floor((level - 1) / 2))],
    xp,
    into: xp - floor,
    span: xpForLevel(level + 1) - floor,
  }
}
