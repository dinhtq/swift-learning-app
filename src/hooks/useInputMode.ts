import { useEffect } from 'react'

export type InputMode = 'keyboard' | 'pointer'

const MODIFIERS = new Set(['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'])

/**
 * Which mode an input event puts the app in, or null to leave it alone.
 * Like a console game swapping button prompts: keys → keyboard, a real mouse → pointer.
 */
export function modeFor(e: { type: string; key?: string; movementX?: number; movementY?: number; pointerType?: string }): InputMode | null {
  if (e.type === 'keydown') return e.key && !MODIFIERS.has(e.key) ? 'keyboard' : null
  if (e.pointerType === 'touch' || e.pointerType === 'pen') return null
  if (e.type === 'pointermove') {
    // Scrolling and layout shifts fire moves with no movement; ignore those.
    const moved = Math.abs(e.movementX ?? 0) + Math.abs(e.movementY ?? 0)
    return moved > 2 ? 'pointer' : null
  }
  if (e.type === 'pointerdown') return 'pointer'
  return null
}

/** Keeps `<html data-input>` in step with the last way the user drove the app. */
export function useInputMode() {
  useEffect(() => {
    const root = document.documentElement
    root.dataset.input ??= 'pointer'
    const on = (e: Event) => {
      const m = modeFor(e as KeyboardEvent & PointerEvent)
      if (m && root.dataset.input !== m) root.dataset.input = m
    }
    const types = ['keydown', 'pointermove', 'pointerdown'] as const
    types.forEach((t) => window.addEventListener(t, on, { capture: true, passive: true }))
    return () => types.forEach((t) => window.removeEventListener(t, on, { capture: true }))
  }, [])
}
