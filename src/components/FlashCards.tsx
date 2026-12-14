import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cards, decks, type DeckId, type FlashCard } from '../content/cards'
import { CodeBlock } from './CodeBlock'
import { Inline } from './Inline'

export type CardMark = 'known' | 'again'

type DeckFilter = DeckId | 'all'

const deckById = Object.fromEntries(decks.map((d) => [d.id, d]))

function shuffled<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/**
 * Reels-style flash cards: one full-height card per screen, vertical
 * scroll-snap to move between them, tap (or Space) to flip.
 */
export function FlashCards({
  marks,
  setMark,
  resetMarks,
  openLesson,
}: {
  marks: Record<string, CardMark>
  setMark: (id: string, mark: CardMark | undefined) => void
  resetMarks: () => void
  openLesson: (id: string) => void
}) {
  const [deck, setDeck] = useState<DeckFilter>('all')
  const [hideKnown, setHideKnown] = useState(false)
  const [order, setOrder] = useState<string[]>(() => cards.map((c) => c.id))
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set())
  const [active, setActive] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)

  // Freeze the "hide known" snapshot so marking a card doesn't yank it out from under you.
  const [hiddenSnapshot, setHiddenSnapshot] = useState<Set<string>>(() => new Set())

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [])
  const visible: FlashCard[] = useMemo(
    () =>
      order
        .map((id) => byId.get(id)!)
        .filter((c) => deck === 'all' || c.deck === deck)
        .filter((c) => !hideKnown || !hiddenSnapshot.has(c.id)),
    [order, byId, deck, hideKnown, hiddenSnapshot],
  )

  const jumpToTop = () => {
    scroller.current?.scrollTo({ top: 0 })
    setActive(0)
    setFlipped(new Set())
  }

  const chooseDeck = (d: DeckFilter) => {
    setDeck(d)
    jumpToTop()
  }

  const toggleHideKnown = () => {
    setHiddenSnapshot(new Set(Object.keys(marks).filter((id) => marks[id] === 'known')))
    setHideKnown((h) => !h)
    jumpToTop()
  }

  const shuffle = () => {
    setOrder((o) => shuffled(o))
    jumpToTop()
  }

  const scrollToIndex = useCallback((i: number) => {
    const el = scroller.current
    if (!el) return
    el.scrollTo({ top: i * el.clientHeight, behavior: 'smooth' })
  }, [])

  const onScroll = () => {
    const el = scroller.current
    if (!el) return
    setActive(Math.round(el.scrollTop / el.clientHeight))
  }

  const flip = useCallback(
    (id: string) =>
      setFlipped((f) => {
        const n = new Set(f)
        if (n.has(id)) n.delete(id)
        else n.add(id)
        return n
      }),
    [],
  )

  const mark = useCallback(
    (card: FlashCard, m: CardMark, index: number) => {
      setMark(card.id, marks[card.id] === m ? undefined : m)
      if (marks[card.id] !== m) setTimeout(() => scrollToIndex(index + 1), 220)
    },
    [marks, setMark, scrollToIndex],
  )

  // Keyboard: ↑/↓ or j/k to move, Space/Enter to flip, g = got it, a = again.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || e.metaKey || e.ctrlKey || e.altKey) return
      const card = visible[active]
      if (['ArrowDown', 'j', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        scrollToIndex(Math.min(active + 1, visible.length))
      } else if (['ArrowUp', 'k', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        scrollToIndex(Math.max(active - 1, 0))
      } else if ((e.key === ' ' || e.key === 'Enter') && card) {
        if (t.tagName === 'BUTTON') return
        e.preventDefault()
        flip(card.id)
      } else if (e.key === 'g' && card) mark(card, 'known', active)
      else if (e.key === 'a' && card) mark(card, 'again', active)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, active, scrollToIndex, flip, mark])

  const knownCount = cards.filter((c) => marks[c.id] === 'known').length
  const againCount = cards.filter((c) => marks[c.id] === 'again').length

  return (
    <div className="reels-page">
      <div className="reels-toolbar">
        <div className="reels-decks" role="tablist" aria-label="Deck">
          <button role="tab" aria-selected={deck === 'all'} className={deck === 'all' ? 'is-active' : ''} onClick={() => chooseDeck('all')}>
            All
          </button>
          {decks.map((d) => (
            <button
              key={d.id}
              role="tab"
              aria-selected={deck === d.id}
              className={deck === d.id ? 'is-active' : ''}
              onClick={() => chooseDeck(d.id)}
            >
              <span aria-hidden>{d.emoji}</span> {d.title}
            </button>
          ))}
        </div>
        <div className="reels-actions">
          <button className={hideKnown ? 'is-active' : ''} onClick={toggleHideKnown} aria-pressed={hideKnown}>
            Hide known
          </button>
          <button onClick={shuffle}>Shuffle</button>
        </div>
      </div>

      <div className="reels" ref={scroller} onScroll={onScroll} tabIndex={-1}>
        {visible.map((card, i) => {
          const isFlipped = flipped.has(card.id)
          const m = marks[card.id]
          const d = deckById[card.deck]
          return (
            <section className="reel" key={card.id} aria-label={`Card ${i + 1} of ${visible.length}`}>
              <div className={`reel-card deck-${card.deck} ${isFlipped ? 'is-flipped' : ''}`}>
                <div
                  className="reel-flip"
                  role="button"
                  tabIndex={0}
                  aria-pressed={isFlipped}
                  aria-label={isFlipped ? 'Answer shown. Activate to show the question' : 'Reveal answer'}
                  onClick={(e) => {
                    // Let the code block's Copy button work without flipping the card.
                    if ((e.target as HTMLElement).closest('.code')) return
                    flip(card.id)
                  }}
                >
                  <div className="reel-face reel-front">
                    <div className="reel-meta">
                      <span className="reel-deck">
                        {d.emoji} {d.title}
                      </span>
                      <span className="reel-count">
                        {i + 1} / {visible.length}
                      </span>
                    </div>
                    <p className="reel-prompt">
                      <Inline text={card.front} />
                    </p>
                    <span className="reel-hint">Tap to reveal</span>
                  </div>
                  <div className="reel-face reel-back">
                    <div className="reel-meta">
                      <span className="reel-deck">Answer</span>
                      <span className="reel-count">
                        {i + 1} / {visible.length}
                      </span>
                    </div>
                    <div className="reel-answer">
                      <p>
                        <Inline text={card.back} />
                      </p>
                      {card.code && <CodeBlock code={card.code} lang="swift" dark />}
                    </div>
                  </div>
                </div>

                <div className="reel-rail">
                  <button
                    className={`rail-btn known ${m === 'known' ? 'is-on' : ''}`}
                    onClick={() => mark(card, 'known', i)}
                    aria-pressed={m === 'known'}
                    title="Got it (g)"
                  >
                    <span aria-hidden>✓</span>
                    <small>Got it</small>
                  </button>
                  <button
                    className={`rail-btn again ${m === 'again' ? 'is-on' : ''}`}
                    onClick={() => mark(card, 'again', i)}
                    aria-pressed={m === 'again'}
                    title="Review again (a)"
                  >
                    <span aria-hidden>↻</span>
                    <small>Again</small>
                  </button>
                  <button className="rail-btn" onClick={() => flip(card.id)} title="Flip (space)">
                    <span aria-hidden>⇄</span>
                    <small>Flip</small>
                  </button>
                  {card.lesson && (
                    <button className="rail-btn" onClick={() => openLesson(card.lesson!)} title="Open the lesson">
                      <span aria-hidden>↗</span>
                      <small>Lesson</small>
                    </button>
                  )}
                </div>
              </div>
            </section>
          )
        })}

        <section className="reel reel-end">
          <div className="reel-card reel-summary">
            <p className="reel-prompt">{visible.length ? "That's the stack 🎉" : 'Nothing left here 🎉'}</p>
            <p className="reel-stats">
              <strong>{knownCount}</strong> known · <strong>{againCount}</strong> to review · {cards.length} total
            </p>
            <div className="reel-end-actions">
              <button onClick={shuffle}>Shuffle &amp; restart</button>
              <button onClick={jumpToTop}>Back to top</button>
              <button
                className="link-btn"
                onClick={() => {
                  if (window.confirm('Clear all flash-card marks?')) resetMarks()
                }}
              >
                Clear marks
              </button>
            </div>
            <p className="reel-keys">↑ ↓ move · space flip · g got it · a again</p>
          </div>
        </section>
      </div>
    </div>
  )
}
