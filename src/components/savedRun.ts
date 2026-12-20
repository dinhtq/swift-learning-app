import { cards, type FlashCard, type SubDeckId } from '../content/cards'
import { allSubDeckIds, migrateDecks } from './deckSelection'
import { buildQueue, type Slot } from './reviewQueue'

/** Everything needed to put the flash-cards page back the way it was left. */
export interface SavedRun {
  /** Sub-decks in this run. */
  decks: SubDeckId[]
  hideKnown: boolean
  /** Cards known when "Hide known" was turned on. */
  hidden: string[]
  order: string[]
  queue: Slot[]
  picked: Record<string, number>
  results: Record<string, { first: boolean; last: boolean }>
  flipped: string[]
  /** Position on screen. `queue.length` is the summary card. */
  active: number
  /** Slot on screen, or null on the summary card. */
  activeKey: string | null
}

const RUN_KEY = 'swift-guide:cards-run:v2'
/** Older runs stored a single `deck` instead of `decks`. */
const RUN_KEY_V1 = 'swift-guide:cards-run:v1'

export const freshRun = (all: FlashCard[]): SavedRun => ({
  decks: allSubDeckIds,
  hideKnown: false,
  hidden: [],
  order: all.map((c) => c.id),
  queue: buildQueue(all),
  picked: {},
  results: {},
  flipped: [],
  active: 0,
  activeKey: all[0]?.id ? `${all[0].id}#0` : null,
})

/**
 * Bring a saved run up to date with the current cards: drop removed ones and
 * add new ones to the end, so editing the deck doesn't lose your place.
 */
export function restoreRun(saved: Partial<SavedRun> | null, all: FlashCard[]): SavedRun {
  if (!saved || !Array.isArray(saved.queue) || !Array.isArray(saved.order)) return freshRun(all)
  const run: SavedRun = { ...freshRun([]), ...saved, decks: migrateDecks(saved) } as SavedRun
  const byId = new Map(all.map((c) => [c.id, c]))

  const added = all.filter((c) => !run.order.includes(c.id))
  const order = [...run.order.filter((id) => byId.has(id)), ...added.map((c) => c.id)]
  // A slot is stale if its card is gone or has a different number of options.
  const kept = run.queue.filter((s) => byId.get(s.cardId)?.options.length === s.options.length)
  const changed = all.filter(
    (c) => run.queue.some((s) => s.cardId === c.id) && !kept.some((s) => s.cardId === c.id),
  )
  const inDeck = [...added, ...changed].filter((c) => run.decks.includes(c.subdeck))
  const queue = [...kept, ...buildQueue(inDeck)]

  const keys = new Set(queue.map((s) => s.key))
  const fresh = new Set(inDeck.map((c) => `${c.id}#0`))
  const stillValid = (key: string) => keys.has(key) && !fresh.has(key)
  const picked = Object.fromEntries(Object.entries(run.picked).filter(([key]) => stillValid(key)))

  const found = queue.findIndex((s) => s.key === run.activeKey)
  // From the summary card, land on the first newly added card (or the summary again).
  const active = found !== -1 ? found : run.activeKey === null ? kept.length : Math.min(run.active, queue.length)

  return {
    ...run,
    order,
    queue,
    picked,
    results: Object.fromEntries(Object.entries(run.results).filter(([id]) => byId.has(id))),
    flipped: run.flipped.filter((key) => key in picked),
    active,
    activeKey: queue[active]?.key ?? null,
  }
}

/** True once a run has been saved, so a first visit can open the deck library. */
export function hasSavedRun(): boolean {
  try {
    return localStorage.getItem(RUN_KEY) !== null || localStorage.getItem(RUN_KEY_V1) !== null
  } catch {
    return true
  }
}

export function loadRun(): SavedRun {
  try {
    const raw = localStorage.getItem(RUN_KEY) ?? localStorage.getItem(RUN_KEY_V1)
    return restoreRun(raw ? JSON.parse(raw) : null, cards)
  } catch {
    return freshRun(cards)
  }
}

export function saveRun(run: SavedRun) {
  try {
    localStorage.setItem(RUN_KEY, JSON.stringify(run))
  } catch {
    /* storage unavailable */
  }
}
