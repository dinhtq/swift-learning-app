import { useEffect, useMemo, useRef, useState } from 'react'
import { useFocusTrap } from '../hooks/useFocusTrap'
import { cards, decks, subDecks, type SubDeckId } from '../content/cards'
import {
  allSubDeckIds,
  cardsIn,
  deckStats,
  groupState,
  presetSelection,
  toggleGroup,
  toggleSubDeck,
  type Preset,
} from './deckSelection'
import type { CardMark } from './FlashCards'
import { subDeckIcon } from '../features/drills/meta'
import { Icon } from '../shell/icons'
import { play } from '../sound/sfx'

export interface RunChoice {
  decks: SubDeckId[]
  hideKnown: boolean
  shuffle: boolean
}

const PRESETS: { id: Preset; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'unknown', label: 'Not known yet' },
  { id: 'missed', label: 'Review missed' },
]

/**
 * Full-screen deck picker: tick any mix of sub-decks, see how well you know each,
 * then start a run. Replaces the old one-deck-at-a-time tab row.
 */
export function DeckLibrary({
  marks,
  initial,
  onStart,
  onClose,
}: {
  marks: Record<string, CardMark>
  initial: { decks: SubDeckId[]; hideKnown: boolean }
  onStart: (choice: RunChoice) => void
  onClose: () => void
}) {
  const [selected, setSelected] = useState<SubDeckId[]>(initial.decks)
  const [hideKnown, setHideKnown] = useState(initial.hideKnown)
  const [shuffle, setShuffle] = useState(false)
  const stats = useMemo(() => deckStats(cards, marks), [marks])
  const count = cardsIn(selected, cards).length
  const dialog = useRef<HTMLDivElement>(null)
  useFocusTrap(dialog)
  const missedTotal = allSubDeckIds.reduce((n, id) => n + stats[id].missed, 0)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const applyPreset = (p: Preset) => {
    setSelected(presetSelection(p, stats))
    // Reviewing missed cards is about what you haven't nailed, so skip the ones you know.
    if (p === 'missed') setHideKnown(true)
  }
  const presetCount = (p: Preset) => presetSelection(p, stats).length

  const toggleTile = (id: SubDeckId) => {
    play('move')
    setSelected(toggleSubDeck(selected, id))
  }

  return (
    <div className="deck-library" role="dialog" aria-modal="true" aria-label="Choose decks" ref={dialog} tabIndex={-1}>
      <div className="deck-library-head">
        <div>
          <div className="page-crumbs display">
            <span>Drills /</span>
            <span>Training /</span>
          </div>
          <h2 className="page-title">
            Select decks<span className="page-tag">Training</span>
          </h2>
          <p className="page-lead">Tick any mix of topics. Cards you miss come back later in the same run.</p>
        </div>
        <button className="deck-close" onClick={onClose} aria-label="Close" title="Close (Esc)">
          <Icon name="close" size={18} />
        </button>
      </div>

      <div className="deck-presets display" role="group" aria-label="Quick picks">
        {PRESETS.map((p) => (
          <button
            key={p.id}
            onClick={() => (play('select'), applyPreset(p.id))}
            disabled={p.id === 'missed' && missedTotal === 0}
          >
            {p.label}
            {p.id !== 'all' && <small>{presetCount(p.id)}</small>}
          </button>
        ))}
        <button onClick={() => (play('back'), setSelected([]))} disabled={selected.length === 0}>
          Clear
        </button>
      </div>

      <div className="deck-library-body">
        {decks.map((g, gi) => {
          const state = groupState(g.id, selected)
          const subs = subDecks.filter((s) => s.group === g.id)
          return (
            <section key={g.id} className={`deck-group deck-${g.id} ${state !== 'none' ? 'is-live' : ''}`}>
              <label className="deck-group-head">
                <input
                  type="checkbox"
                  checked={state === 'all'}
                  ref={(el) => {
                    if (el) el.indeterminate = state === 'some'
                  }}
                  onChange={() => (play('move'), setSelected(toggleGroup(selected, g.id)))}
                />
                <span className={`deck-group-box is-${state}`} aria-hidden>
                  {state === 'all' ? <Icon name="check" size={12} strokeWidth={3} /> : state === 'some' ? '–' : ''}
                </span>
                <span className="deck-group-code display">{String(gi + 1).padStart(2, '0')}</span>
                <span className="deck-group-text">
                  <span className="deck-group-title display">{g.title}</span>
                  <span className="deck-group-count display">
                    {subs.reduce((n, s) => n + stats[s.id].total, 0)} cards
                  </span>
                </span>
              </label>
              <div className="deck-tiles">
                {subs.map((s) => {
                  const st = stats[s.id]
                  const on = selected.includes(s.id)
                  const mastered = st.total > 0 && st.known === st.total
                  return (
                    <button
                      key={s.id}
                      className={`deck-tile ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      onClick={() => toggleTile(s.id)}
                    >
                      <span className="deck-tile-art">
                        {on && (
                          <span className="deck-tile-check">
                            <Icon name="check" size={12} strokeWidth={3} />
                          </span>
                        )}
                        {st.missed > 0 && <span className="deck-tile-missed display">{st.missed} review</span>}
                        {mastered && <span className="deck-tile-mastered display">Mastered</span>}
                        <Icon name={subDeckIcon(s)} size={30} className="deck-tile-icon" />
                        <span
                          className="deck-tile-bar"
                          role="img"
                          aria-label={`${st.known} of ${st.total} known`}
                        >
                          <span style={{ width: `${(st.known / st.total) * 100}%` }} />
                        </span>
                      </span>
                      <span className="deck-tile-title display">{s.title}</span>
                      <span className="deck-tile-meta">
                        {st.known}/{st.total} known
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      <div className="deck-library-bar">
        <div className="deck-library-count display">
          <strong>{selected.length}</strong> {selected.length === 1 ? 'deck' : 'decks'} <span>·</span>{' '}
          <strong>{count}</strong> cards
        </div>
        <label className="deck-switch display">
          <input type="checkbox" checked={hideKnown} onChange={(e) => setHideKnown(e.target.checked)} />
          <span className="deck-switch-box" aria-hidden />
          Hide known
        </label>
        <label className="deck-switch display">
          <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} />
          <span className="deck-switch-box" aria-hidden />
          Shuffle
        </label>
        <button
          className="btn-primary deck-start"
          disabled={count === 0}
          onClick={() => (play('select'), onStart({ decks: selected, hideKnown, shuffle }))}
        >
          Start drill
        </button>
      </div>
    </div>
  )
}
