import { useEffect, useEffectEvent } from 'react'

const typing = (t: EventTarget | null) => {
  const el = t as HTMLElement | null
  return !!el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)
}

/**
 * Window-level key bindings, ignored while typing or with ⌘/Ctrl held.
 * The map can change every render; the listener is attached once.
 */
export function useKeys(bindings: Record<string, (e: KeyboardEvent) => void>, enabled = true) {
  const onKey = useEffectEvent((e: KeyboardEvent) => {
    if (typing(e.target) || e.metaKey || e.ctrlKey || e.altKey) return
    bindings[e.key]?.(e)
  })
  useEffect(() => {
    if (!enabled) return
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [enabled])
}

/** Move a focus id around rows of ids with the arrow keys. Rows may differ in length. */
export function gridStep(rows: string[][], current: string, key: string): string {
  const r = Math.max(0, rows.findIndex((row) => row.includes(current)))
  const c = Math.max(0, rows[r]?.indexOf(current) ?? 0)
  const flat = rows.flat()
  switch (key) {
    case 'ArrowRight':
      return flat[Math.min(flat.length - 1, flat.indexOf(current) + 1)] ?? current
    case 'ArrowLeft':
      return flat[Math.max(0, flat.indexOf(current) - 1)] ?? current
    case 'ArrowDown': {
      const row = rows[Math.min(rows.length - 1, r + 1)]
      return row[Math.min(row.length - 1, c)]
    }
    case 'ArrowUp': {
      const row = rows[Math.max(0, r - 1)]
      return row[Math.min(row.length - 1, c)]
    }
    default:
      return current
  }
}
