import { useSyncExternalStore } from 'react'

/** Which language sits beside Swift in comparison blocks. Shared by every block and remembered. */
export type CompareLang = 'ts' | 'go'

const KEY = 'swift-guide:compare-lang'
const listeners = new Set<() => void>()

function read(): CompareLang {
  try {
    return localStorage.getItem(KEY) === 'go' ? 'go' : 'ts'
  } catch {
    return 'ts'
  }
}

let current: CompareLang = read()

export function setCompareLang(value: CompareLang) {
  current = value
  try {
    localStorage.setItem(KEY, value)
  } catch {
    /* storage unavailable */
  }
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useCompareLang(): CompareLang {
  return useSyncExternalStore(subscribe, () => current, () => 'ts')
}
