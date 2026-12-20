import { useEffect, useMemo, useState } from 'react'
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

  return (
    <div className="deck-library" role="dialog" aria-label="Choose decks">
      <div className="deck-library-head">
        <div>
          <h2>Choose your decks</h2>
          <p>Tick any mix of topics. Cards you miss come back during the run.</p>
        </div>
        <button className="deck-close" onClick={onClose} aria-label="Close">
          ✕
        </button>
      </div>

      <div className="deck-presets" role="group" aria-label="Quick picks">
        {PRESETS.map((p) => (
          <button key={p.id} onClick={() => applyPreset(p.id)} disabled={p.id === 'missed' && missedTotal === 0}>
            {p.label}
            {p.id !== 'all' && <small>{presetCount(p.id)}</small>}
          </button>
        ))}
        <button className="link-btn" onClick={() => setSelected([])} disabled={selected.length === 0}>
          Clear
        </button>
      </div>

      <div className="deck-library-body">
        {decks.map((g) => {
          const state = groupState(g.id, selected)
          const subs = subDecks.filter((s) => s.group === g.id)
          return (
            <section key={g.id} className={`deck-group deck-${g.id}`}>
              <label className="deck-group-head">
                <input
                  type="checkbox"
                  checked={state === 'all'}
                  ref={(el) => {
                    if (el) el.indeterminate = state === 'some'
                  }}
                  onChange={() => setSelected(toggleGroup(selected, g.id))}
                />
                <span aria-hidden>{g.emoji}</span>
                <span className="deck-group-title">{g.title}</span>
                <span className="deck-group-count">{subs.reduce((n, s) => n + stats[s.id].total, 0)} cards</span>
              </label>
              <div className="deck-tiles">
                {subs.map((s) => {
                  const st = stats[s.id]
                  const on = selected.includes(s.id)
                  return (
                    <button
                      key={s.id}
                      className={`deck-tile ${on ? 'is-on' : ''}`}
                      aria-pressed={on}
                      onClick={() => setSelected(toggleSubDeck(selected, s.id))}
                    >
                      <span className="deck-tile-check" aria-hidden>
                        {on ? '✓' : ''}
                      </span>
                      <span className="deck-tile-emoji" aria-hidden>
                        {s.emoji}
                      </span>
                      <span className="deck-tile-title">{s.title}</span>
                      <span className="deck-tile-meta">
                        {st.known}/{st.total} known
                        {st.missed > 0 && <span className="deck-tile-missed">{st.missed} to review</span>}
                      </span>
                      <span
                        className="deck-tile-bar"
                        role="img"
                        aria-label={`${st.known} of ${st.total} known`}
                      >
                        <span style={{ width: `${(st.known / st.total) * 100}%` }} />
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
        <div className="deck-library-count">
          <strong>{selected.length}</strong> {selected.length === 1 ? 'deck' : 'decks'} · <strong>{count}</strong> cards
        </div>
        <label className="deck-switch">
          <input type="checkbox" checked={hideKnown} onChange={(e) => setHideKnown(e.target.checked)} /> Hide known
        </label>
        <label className="deck-switch">
          <input type="checkbox" checked={shuffle} onChange={(e) => setShuffle(e.target.checked)} /> Shuffle
        </label>
        <button
          className="deck-start"
          disabled={count === 0}
          onClick={() => onStart({ decks: selected, hideKnown, shuffle })}
        >
          Start
        </button>
      </div>
    </div>
  )
}
