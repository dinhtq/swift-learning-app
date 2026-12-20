import { emptyState, type SyncState } from './items'

const KEY = 'swift-guide:sync:v1'

export function loadState(): SyncState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...emptyState(), ...JSON.parse(raw) }
  } catch {
    /* storage unavailable */
  }
  return emptyState()
}

export function saveState(state: SyncState) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable */
  }
}
