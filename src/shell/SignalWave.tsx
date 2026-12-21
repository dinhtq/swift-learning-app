import { useEffect, useLayoutEffect, useRef } from 'react'
import { onSfx, type Sfx } from '../sound/sfx'
import { renderWave } from './waveMath'

/** Screen pixels per dither cell. */
const CELL = 2
const FRAME_MS = 1000 / 30
const KICK: Partial<Record<Sfx, number>> = { move: 0.2, select: 0.4, back: 0.3, check: 0.3, uncheck: 0.2 }
/** Wave time runs at this fraction of real time: a slow, drifting signal. */
const SPEED = 0.4

const rgbVar = (name: string, fallback: [number, number, number]) => {
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim().split(/\s+/).map(Number)
  return v.length === 3 && v.every(Number.isFinite) ? (v as [number, number, number]) : fallback
}

/**
 * Decorative dithered audio-wave along the menu's left edge.
 * `focusY()` returns the focused item's centre in px from the top of the canvas;
 * it's read every frame so it tracks items while they animate.
 * `redrawKey` changes whenever the picture should change (for reduced motion's still frame).
 */
export function SignalWave({ focusY, strong, redrawKey }: { focusY: () => number; strong: boolean; redrawKey: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const target = useRef({ focusY, strong })
  useLayoutEffect(() => {
    target.current = { focusY, strong }
  })

  useEffect(() => {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const accent = rgbVar('--accent-rgb', [245, 154, 35])
    const neutral: [number, number, number] = [214, 218, 208]
    const seed = Math.random() * 10
    let img: ImageData | null = null
    let kick = 0
    let row = target.current.focusY() / CELL
    // Start silent and fade in.
    let gain = 0
    let raf = 0
    let last = 0

    const size = () => {
      const w = Math.max(1, Math.round(el.clientWidth / CELL))
      const h = Math.max(1, Math.round(el.clientHeight / CELL))
      if (el.width !== w || el.height !== h) {
        el.width = w
        el.height = h
        img = ctx.createImageData(w, h)
      }
      img ??= ctx.createImageData(w, h)
    }

    const draw = (t: number) => {
      size()
      const goalRow = target.current.focusY() / CELL
      const goalGain = target.current.strong ? 1 : 0.55
      // Ease toward the target so moving through the menu glides, not jumps.
      row += (goalRow - row) * (reduced.matches ? 1 : 0.08)
      gain += (goalGain - gain) * (reduced.matches ? 1 : 0.04)
      kick *= 0.95
      // A slow breath so the texture swells and fades rather than holding steady.
      const breath = reduced.matches ? 1 : 0.8 + 0.2 * Math.sin(t * 0.9)
      renderWave(img!, { t, focusRow: row, spread: 34, kick, gain: gain * breath, seed, accent, neutral })
      ctx.putImageData(img!, 0, 0)
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      if (now - last < FRAME_MS) return
      last = now
      draw((now / 1000) * SPEED)
    }
    const start = () => {
      cancelAnimationFrame(raf)
      if (reduced.matches || document.hidden) draw(0)
      else raf = requestAnimationFrame(loop)
    }

    const offSfx = onSfx((s) => {
      kick = Math.min(1, kick + (KICK[s] ?? 1))
    })
    const still = () => (reduced.matches || document.hidden) && draw(0)
    const ro = new ResizeObserver(still)
    ro.observe(el)
    el.addEventListener('redraw', still)
    document.addEventListener('visibilitychange', start)
    reduced.addEventListener('change', start)
    start()
    return () => {
      cancelAnimationFrame(raf)
      offSfx()
      ro.disconnect()
      el.removeEventListener('redraw', still)
      document.removeEventListener('visibilitychange', start)
      reduced.removeEventListener('change', start)
    }
  }, [])

  // Reduced motion draws one frame per change instead of looping.
  useEffect(() => {
    // Wait a beat so items have settled into their new size.
    const id = window.setTimeout(() => canvas.current?.dispatchEvent(new Event('redraw')), 250)
    return () => window.clearTimeout(id)
  }, [redrawKey])

  return <canvas ref={canvas} className="signal-wave" aria-hidden />
}
