import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { Icon } from '../shell/icons'
import { categories, packs, preview, type SoundCategory, type SoundPrefs } from './sfx'
import './sound-settings.css'

interface Props {
  prefs: SoundPrefs
  onChange: (next: SoundPrefs) => void
}

/** The speaker button in the top cluster, and the compact audio panel it opens. */
export function SoundSettings({ prefs, onChange }: Props) {
  const [open, setOpen] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  useFocusTrap(panel, open)

  // Close on outside click and on Esc. Esc is caught before the page's own
  // Esc (= Back) binding so closing the panel doesn't also leave the screen.
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      e.stopImmediatePropagation()
      setOpen(false)
    }
    window.addEventListener('pointerdown', onDown)
    window.addEventListener('keydown', onKey, true)
    return () => {
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('keydown', onKey, true)
    }
  }, [open])

  const set = (patch: Partial<SoundPrefs>) => onChange({ ...prefs, ...patch })
  const toggleCategory = (c: SoundCategory) =>
    set({ muted: prefs.muted.includes(c) ? prefs.muted.filter((x) => x !== c) : [...prefs.muted, c] })
  const vol = Math.round(prefs.volume * 100)

  return (
    <div className="sound-settings" ref={root}>
      <button
        className="icon-btn"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="dialog"
        aria-pressed={prefs.enabled}
        aria-label="Sound settings"
        title={prefs.enabled ? 'Sound on' : 'Sound off'}
      >
        <Icon name={prefs.enabled ? 'soundOn' : 'soundOff'} size={18} />
      </button>

      {open && (
        <div className="sound-panel" role="dialog" aria-label="Sound settings" ref={panel} tabIndex={-1}>
          <header className="sound-head">
            <span className="sound-title">Audio</span>
            <label className="sound-switch">
              <input
                type="checkbox"
                checked={prefs.enabled}
                onChange={(e) => {
                  set({ enabled: e.target.checked })
                  if (e.target.checked) preview(prefs.pack, 'select')
                }}
              />
              <span className="sound-switch-track" aria-hidden />
              <span className="sr-only">Sound {prefs.enabled ? 'on' : 'off'}</span>
            </label>
          </header>

          <div className={`sound-body ${prefs.enabled ? '' : 'is-off'}`}>
            <div className="sound-row">
              <Icon name="soundOn" size={14} />
              <input
                className="sound-range"
                type="range"
                min={0}
                max={100}
                step={5}
                value={vol}
                onChange={(e) => set({ volume: Number(e.target.value) / 100 })}
                onPointerUp={() => preview(prefs.pack, 'move')}
                onKeyUp={() => preview(prefs.pack, 'move')}
                style={{ '--fill': `${vol}%` } as CSSProperties}
                aria-label="Volume"
              />
              <span className="sound-value">{vol}</span>
            </div>

            <div className="sound-seg" role="radiogroup" aria-label="Sound pack">
              {packs.map((p) => (
                <button
                  key={p.id}
                  role="radio"
                  aria-checked={prefs.pack === p.id}
                  className={prefs.pack === p.id ? 'is-on' : ''}
                  onClick={() => {
                    set({ pack: p.id })
                    preview(p.id, 'select')
                  }}
                >
                  {p.name}
                </button>
              ))}
            </div>

            <div className="sound-chips" role="group" aria-label="Play sounds for">
              {categories.map((c) => {
                const on = !prefs.muted.includes(c.id)
                return (
                  <button
                    key={c.id}
                    aria-pressed={on}
                    className={on ? 'is-on' : ''}
                    onClick={() => {
                      toggleCategory(c.id)
                      if (!on) preview(prefs.pack, 'move')
                    }}
                  >
                    {c.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
