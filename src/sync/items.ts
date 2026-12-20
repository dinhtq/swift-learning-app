import type { CardMark } from '../components/FlashCards'
import type { Progress } from '../progress'

/**
 * Progress as a flat set of items, so two devices can merge per item
 * (last write wins) instead of overwriting each other's whole blob.
 * Everything here is pure: no network, no storage.
 */
export type Kind = 'lesson' | 'quiz' | 'build_step' | 'build_mission' | 'card' | 'pref'

export interface Item {
  kind: Kind
  key: string
  /** Quiz answer, card mark or pref value; null for plain flags. */
  value: unknown
  /** A tombstone: the item was un-checked. Kept so stale devices can't resurrect it. */
  deleted: boolean
  /** Milliseconds since the epoch, from the writer's clock. */
  updatedAt: number
}

/** What we last knew about an item, from either side. `v` is {@link valueKey}. */
export interface Meta {
  t: number
  v: string
}

export interface SyncState {
  /** The signed-in user these entries belong to. */
  owner: string | null
  meta: Record<string, Meta>
  /** Changes not yet confirmed by the server, newest per item. */
  outbox: Record<string, Item>
  /** Highest remote `updated_at` merged so far. */
  cursor: number
}

export const emptyState = (owner: string | null = null): SyncState => ({ owner, meta: {}, outbox: {}, cursor: 0 })

export const itemId = (kind: Kind, key: string) => `${kind}:${key}`

const DELETED = '\u0000deleted'
/** Identity of an item's content, ignoring time. */
export const valueKey = (i: Pick<Item, 'value' | 'deleted'>) => (i.deleted ? DELETED : JSON.stringify(i.value ?? null))

interface Snap {
  kind: Kind
  key: string
  value: unknown
}

function snapshot(p: Progress): Map<string, Snap> {
  const s = new Map<string, Snap>()
  const put = (kind: Kind, key: string, value: unknown = null) => s.set(itemId(kind, key), { kind, key, value })
  p.completed.forEach((k) => put('lesson', k))
  Object.entries(p.quiz).forEach(([k, v]) => put('quiz', k, v))
  ;(p.build ?? []).forEach((k) => put('build_step', k))
  ;(p.buildMissions ?? []).forEach((k) => put('build_mission', k))
  Object.entries(p.cards ?? {}).forEach(([k, v]) => put('card', k, v))
  if (p.buildLast) put('pref', 'buildLast', p.buildLast)
  return s
}

const live = (s: Snap, updatedAt: number): Item => ({ ...s, deleted: false, updatedAt })
const tombstone = (s: Snap, updatedAt: number): Item => ({ kind: s.kind, key: s.key, value: null, deleted: true, updatedAt })

/** Items that differ between two progress objects, stamped `now`. */
export function diffProgress(prev: Progress, next: Progress, now: number): Item[] {
  const a = snapshot(prev)
  const b = snapshot(next)
  const out: Item[] = []
  for (const [id, n] of b) {
    const o = a.get(id)
    if (!o || JSON.stringify(o.value) !== JSON.stringify(n.value)) out.push(live(n, now))
  }
  for (const [id, o] of a) if (!b.has(id)) out.push(tombstone(o, now))
  return out
}

/**
 * Write items into a progress object. Returns the same object when nothing changes,
 * so applying the same items twice is a no-op. Display prefs are never touched.
 */
export function applyItems(p: Progress, items: Item[]): Progress {
  const completed = new Set(p.completed)
  const build = new Set(p.build ?? [])
  const missions = new Set(p.buildMissions ?? [])
  const quiz = { ...p.quiz }
  const cards = { ...(p.cards ?? {}) }
  let buildLast = p.buildLast
  let changed = false

  const flag = (set: Set<string>, key: string, on: boolean) => {
    if (set.has(key) === on) return
    if (on) set.add(key)
    else set.delete(key)
    changed = true
  }

  for (const it of items) {
    const on = !it.deleted
    switch (it.kind) {
      case 'lesson':
        flag(completed, it.key, on)
        break
      case 'build_step':
        flag(build, it.key, on)
        break
      case 'build_mission':
        flag(missions, it.key, on)
        break
      case 'quiz':
        if (!on && it.key in quiz) {
          delete quiz[it.key]
          changed = true
        } else if (on && typeof it.value === 'number' && quiz[it.key] !== it.value) {
          quiz[it.key] = it.value
          changed = true
        }
        break
      case 'card': {
        const mark = it.value as CardMark
        if (!on && it.key in cards) {
          delete cards[it.key]
          changed = true
        } else if (on && (mark === 'known' || mark === 'again') && cards[it.key] !== mark) {
          cards[it.key] = mark
          changed = true
        }
        break
      }
      case 'pref':
        if (it.key === 'buildLast') {
          const v = on && typeof it.value === 'string' ? it.value : undefined
          if (v !== buildLast) {
            buildLast = v
            changed = true
          }
        }
        break
    }
  }

  if (!changed) return p
  return {
    ...p,
    completed: [...completed],
    quiz,
    build: [...build],
    buildMissions: [...missions],
    buildLast,
    cards,
  }
}

/** Record local changes: remember them as the latest known state and queue them for upload. */
export function recordChanges(state: SyncState, changes: Item[]): SyncState {
  const meta = { ...state.meta }
  const outbox = { ...state.outbox }
  for (const c of changes) {
    const id = itemId(c.kind, c.key)
    const v = valueKey(c)
    // Already known, e.g. the echo of a remote change we just applied.
    if (meta[id]?.v === v) continue
    meta[id] = { t: c.updatedAt, v }
    outbox[id] = c
  }
  return { ...state, meta, outbox }
}

/**
 * Items that exist locally but were never stamped (progress from before sync existed)
 * are stamped `now` and queued, so a first sign-in uploads them instead of losing them.
 */
export function stampUnsynced(state: SyncState, p: Progress, now: number): SyncState {
  const unstamped: Item[] = []
  for (const [id, s] of snapshot(p)) if (!state.meta[id]) unstamped.push(live(s, now))
  return unstamped.length ? recordChanges(state, unstamped) : state
}

/**
 * Merge rows pulled from the server. A remote item wins only if it is strictly newer
 * than what we last knew; ties keep the local side. Returns the items to write into progress.
 */
export function mergeRemote(state: SyncState, remote: Item[]): { state: SyncState; apply: Item[] } {
  const meta = { ...state.meta }
  const outbox = { ...state.outbox }
  const apply: Item[] = []
  let cursor = state.cursor
  for (const r of remote) {
    cursor = Math.max(cursor, r.updatedAt)
    const id = itemId(r.kind, r.key)
    if (r.updatedAt <= (meta[id]?.t ?? -1)) continue
    meta[id] = { t: r.updatedAt, v: valueKey(r) }
    delete outbox[id]
    apply.push(r)
  }
  return { state: { ...state, meta, outbox, cursor }, apply }
}

/** Drop uploaded items from the outbox, unless they were changed again while uploading. */
export function markPushed(state: SyncState, pushed: Item[]): SyncState {
  const outbox = { ...state.outbox }
  for (const p of pushed) {
    const id = itemId(p.kind, p.key)
    const cur = outbox[id]
    if (cur && cur.updatedAt === p.updatedAt && valueKey(cur) === valueKey(p)) delete outbox[id]
  }
  return { ...state, outbox }
}
