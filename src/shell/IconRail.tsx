import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import type { Rank } from '../rank'
import type { Section } from '../router'
import { play } from '../sound/sfx'
import { focusContent } from './focusContent'
import { Icon } from './icons'
import { RankBadge } from './RankBadge'
import { menuIndex, type RailItem } from './sections'
import { SignalWave } from './SignalWave'

const OPEN_DELAY = 120
const CLOSE_DELAY = 250
const wide = () => window.matchMedia('(min-width: 821px)').matches
const keyboardMode = () => document.documentElement.dataset.input === 'keyboard'

/**
 * Main menu, MW-style. On wide screens a slim icon rail that expands into a big
 * labelled list on hover, on focus, or with `M`; on phones a bottom tab bar.
 * Inside: ↑/↓ move, Enter/→ go, Esc/← close.
 */
export function IconRail({
  items,
  active,
  rank,
  open,
  setOpen,
}: {
  items: RailItem[]
  active: Section
  rank: Rank
  open: boolean
  setOpen: (open: boolean) => void
}) {
  const activeIdx = Math.max(0, items.findIndex((it) => it.id === active))
  const [focusIdx, setFocusIdx] = useState(activeIdx)
  const nav = useRef<HTMLElement>(null)
  const links = useRef<(HTMLAnchorElement | null)[]>([])
  const timer = useRef(0)

  const later = (fn: () => void, ms: number) => {
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(fn, ms)
  }
  useEffect(() => () => window.clearTimeout(timer.current), [])

  // Each time the menu opens (or the section changes), the highlight starts on the current section.
  const [seen, setSeen] = useState({ open, activeIdx })
  if (seen.open !== open || seen.activeIdx !== activeIdx) {
    setSeen({ open, activeIdx })
    if (open) setFocusIdx(activeIdx)
  }

  // Opened from the keyboard (M, or Tab into the rail): put focus on the highlighted item.
  useEffect(() => {
    if (open && keyboardMode() && !nav.current?.contains(document.activeElement)) links.current[activeIdx]?.focus()
  }, [open, activeIdx])

  const close = (refocus: boolean) => {
    window.clearTimeout(timer.current)
    setOpen(false)
    if (refocus) focusContent()
  }

  const moveTo = (i: number) => {
    const next = Math.min(items.length - 1, Math.max(0, i))
    if (next === focusIdx) return
    play('move')
    setFocusIdx(next)
    links.current[next]?.focus()
  }

  const go = (i: number) => {
    play('select')
    close(false)
    if (items[i].id === active) focusContent()
    else window.location.hash = items[i].href.replace(/^#/, '')
  }

  const onKeyDown = (e: KeyboardEvent) => {
    if (!wide()) return
    const keys: Record<string, () => void> = {
      ArrowDown: () => moveTo(focusIdx + 1),
      ArrowUp: () => moveTo(focusIdx - 1),
      Home: () => moveTo(0),
      End: () => moveTo(items.length - 1),
      Enter: () => go(focusIdx),
      ArrowRight: () => go(focusIdx),
      ' ': () => go(focusIdx),
      Escape: () => (play('back'), close(true)),
      ArrowLeft: () => (play('back'), close(true)),
    }
    const fn = keys[e.key]
    if (!fn) return
    // Keep page-level arrow bindings (mission grid, lesson paging) from also firing.
    e.preventDefault()
    e.stopPropagation()
    fn()
  }

  const shown = open ? focusIdx : activeIdx

  return (
    <>
      <nav
        ref={nav}
        className={`rail ${open ? 'is-open' : ''}`}
        aria-label="Main menu"
        onPointerEnter={(e) => e.pointerType === 'mouse' && wide() && later(() => setOpen(true), OPEN_DELAY)}
        onPointerLeave={(e) => {
          if (e.pointerType !== 'mouse') return
          // A keyboard user parked in the menu keeps it open.
          if (nav.current?.contains(document.activeElement) && keyboardMode()) return
          later(() => close(false), CLOSE_DELAY)
        }}
        onFocus={() => wide() && !open && (window.clearTimeout(timer.current), setOpen(true))}
        onBlur={(e) => {
          if (!nav.current?.contains(e.relatedTarget as Node)) close(false)
        }}
        onKeyDown={onKeyDown}
      >
        <SignalWave
          focusY={() => {
            const a = links.current[shown]?.getBoundingClientRect()
            const top = nav.current?.getBoundingClientRect().top ?? 0
            return a ? a.top - top + a.height / 2 : 0
          }}
          strong={open}
          redrawKey={`${open}-${shown}`}
        />
        <div className="rail-rank">
          <RankBadge rank={rank} />
          <div className="rail-rank-text" aria-hidden={!open}>
            <span className="rail-rank-title">{rank.title}</span>
            <span className="rail-rank-xp">
              {rank.into.toLocaleString()} / {rank.span.toLocaleString()} XP
            </span>
          </div>
        </div>
        <ul className="rail-items">
          {items.map((it, i) => (
            <li key={it.id}>
              <a
                ref={(el) => {
                  links.current[i] = el
                }}
                href={it.href}
                tabIndex={i === shown ? 0 : -1}
                className={`rail-item ${it.id === active ? 'is-active' : ''} ${i === shown ? 'is-focus' : ''}`}
                aria-current={it.id === active ? 'page' : undefined}
                onPointerEnter={(e) => open && e.pointerType === 'mouse' && moveTo(i)}
                onClick={(e) => {
                  e.preventDefault()
                  go(i)
                }}
              >
                <Icon name={it.icon} />
                <span className="rail-label">
                  <small className="rail-index" aria-hidden>
                    {menuIndex(i)}
                  </small>
                  {it.label}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <div className={`menu-scrim ${open ? 'is-open' : ''}`} aria-hidden onClick={() => close(false)} />
    </>
  )
}
