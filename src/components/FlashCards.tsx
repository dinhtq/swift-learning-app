import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cards, decks, type DeckId, type FlashCard } from '../content/cards'
import { CodeBlock } from './CodeBlock'
import { Inline } from './Inline'

/** `known` = answered right, `again` = answered wrong (review it). */
export type CardMark = 'known' | 'again'

type DeckFilter = DeckId | 'all'

const deckById = Object.fromEntries(decks.map((d) => [d.id, d]))
const KEYS = ['1', '2', '3', '4']

function shuffled<T>(list: T[]): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** A random display order of option indices for every card. */
const shuffleOptions = () =>
  Object.fromEntries(cards.map((c) => [c.id, shuffled(c.options.map((_, i) => i))]))

/**
 * Reels-style multiple-choice cards: one full-height card per screen,
 * vertical scroll-snap between cards. Pick an option and the card flips
 * to show whether you were right and why.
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
  const [optionOrder, setOptionOrder] = useState<Record<string, number[]>>(shuffleOptions)
  /** This session's picks: card id → original option index. */
  const [picked, setPicked] = useState<Record<string, number>>({})
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set())
  const [active, setActive] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)
  const flipTimers = useRef<number[]>([])

  // Snapshot of known cards when "Hide known" is turned on, so answering doesn't yank cards away.
  const [hiddenSnapshot, setHiddenSnapshot] = useState<Set<string>>(() => new Set())

  useEffect(() => {
    const timers = flipTimers.current
    return () => timers.forEach((t) => clearTimeout(t))
  }, [])

  const byId = useMemo(() => new Map(cards.map((c) => [c.id, c])), [])
  const visible: FlashCard[] = useMemo(
    () =>
      order
        .map((id) => byId.get(id)!)
        .filter((c) => deck === 'all' || c.deck === deck)
        .filter((c) => !hideKnown || !hiddenSnapshot.has(c.id)),
    [order, byId, deck, hideKnown, hiddenSnapshot],
  )

  const restart = () => {
    scroller.current?.scrollTo({ top: 0 })
    setActive(0)
    setFlipped(new Set())
    setPicked({})
  }

  const chooseDeck = (d: DeckFilter) => {
    setDeck(d)
    restart()
  }

  const toggleHideKnown = () => {
    setHiddenSnapshot(new Set(Object.keys(marks).filter((id) => marks[id] === 'known')))
    setHideKnown((h) => !h)
    restart()
  }

  const shuffle = () => {
    setOrder((o) => shuffled(o))
    setOptionOrder(shuffleOptions())
    restart()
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

  const setFlip = useCallback(
    (id: string, on: boolean) =>
      setFlipped((f) => {
        const n = new Set(f)
        if (on) n.add(id)
        else n.delete(id)
        return n
      }),
    [],
  )

  const choose = useCallback(
    (card: FlashCard, optionIndex: number) => {
      if (picked[card.id] !== undefined) return
      setPicked((p) => ({ ...p, [card.id]: optionIndex }))
      setMark(card.id, optionIndex === card.answer ? 'known' : 'again')
      // Let the right/wrong colours register before flipping to the explanation.
      flipTimers.current.push(window.setTimeout(() => setFlip(card.id, true), 750))
    },
    [picked, setMark, setFlip],
  )

  const retry = useCallback(
    (card: FlashCard) => {
      setFlip(card.id, false)
      setPicked((p) => {
        const n = { ...p }
        delete n[card.id]
        return n
      })
    },
    [setFlip],
  )

  // Keyboard: ↑/↓ or j/k move, 1–4 answer, space flips (after answering), r retries.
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
      } else if (!card) {
        return
      } else if (KEYS.includes(e.key)) {
        const shown = optionOrder[card.id]
        const pos = KEYS.indexOf(e.key)
        if (pos < shown.length) choose(card, shown[pos])
      } else if (e.key === ' ' && picked[card.id] !== undefined && t.tagName !== 'BUTTON') {
        e.preventDefault()
        setFlip(card.id, !flipped.has(card.id))
      } else if (e.key === 'r') retry(card)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [visible, active, scrollToIndex, optionOrder, choose, picked, flipped, setFlip, retry])

  const knownCount = cards.filter((c) => marks[c.id] === 'known').length
  const againCount = cards.filter((c) => marks[c.id] === 'again').length
  const sessionAnswered = visible.filter((c) => picked[c.id] !== undefined)
  const sessionRight = sessionAnswered.filter((c) => picked[c.id] === c.answer).length

  return (
    <div className="reels-page">
      <div className="reels-toolbar">
        <div className="reels-decks" role="tablist" aria-label="Deck">
          <button
            role="tab"
            aria-selected={deck === 'all'}
            className={deck === 'all' ? 'is-active' : ''}
            onClick={() => chooseDeck('all')}
          >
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
          const choice = picked[card.id]
          const answered = choice !== undefined
          const correct = choice === card.answer
          const isFlipped = flipped.has(card.id)
          const d = deckById[card.deck]
          const count = (
            <span className="reel-count">
              {i + 1} / {visible.length}
            </span>
          )
          return (
            <section className="reel" key={card.id} aria-label={`Card ${i + 1} of ${visible.length}`}>
              <div className={`reel-card deck-${card.deck} ${isFlipped ? 'is-flipped' : ''}`}>
                <div className="reel-flip">
                  <div className="reel-face reel-front" aria-hidden={isFlipped}>
                    <div className="reel-meta">
                      <span className="reel-deck">
                        {d.emoji} {d.title}
                      </span>
                      {count}
                    </div>
                    <p className="reel-prompt">
                      <Inline text={card.front} />
                    </p>
                    <ol className="reel-options">
                      {optionOrder[card.id].map((oi, pos) => {
                        const state = !answered
                          ? ''
                          : oi === card.answer
                            ? 'is-correct'
                            : oi === choice
                              ? 'is-wrong'
                              : 'is-dim'
                        return (
                          <li key={oi}>
                            <button
                              className={`reel-option ${state}`}
                              onClick={() => choose(card, oi)}
                              disabled={answered}
                              tabIndex={isFlipped ? -1 : 0}
                            >
                              <span className="reel-option-key" aria-hidden>
                                {state === 'is-correct' ? '✓' : state === 'is-wrong' ? '✗' : pos + 1}
                              </span>
                              <span>
                                <Inline text={card.options[oi]} />
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ol>
                  </div>

                  <div className="reel-face reel-back" aria-hidden={!isFlipped}>
                    <div className="reel-meta">
                      <span className={`reel-verdict ${correct ? 'is-correct' : 'is-wrong'}`}>
                        {correct ? '✓ Correct' : '✗ Not quite'}
                      </span>
                      {count}
                    </div>
                    <div className="reel-answer">
                      {answered && !correct && (
                        <p className="reel-right-answer">
                          Answer: <Inline text={card.options[card.answer]} />
                        </p>
                      )}
                      <p>
                        <Inline text={card.back} />
                      </p>
                      {card.code && <CodeBlock code={card.code} lang="swift" dark />}
                    </div>
                  </div>
                </div>

                <div className="reel-rail">
                  {answered && (
                    <button className="rail-btn" onClick={() => setFlip(card.id, !isFlipped)} title="Flip (space)">
                      <span aria-hidden>⇄</span>
                      <small>{isFlipped ? 'Question' : 'Why'}</small>
                    </button>
                  )}
                  {answered && (
                    <button className="rail-btn" onClick={() => retry(card)} title="Try again (r)">
                      <span aria-hidden>↻</span>
                      <small>Retry</small>
                    </button>
                  )}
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
            {sessionAnswered.length > 0 && (
              <p className="reel-stats">
                This run: <strong>{sessionRight}</strong> / {sessionAnswered.length} right
              </p>
            )}
            <p className="reel-stats">
              Overall: <strong>{knownCount}</strong> known · <strong>{againCount}</strong> to review ·{' '}
              {cards.length} total
            </p>
            <div className="reel-end-actions">
              <button onClick={shuffle}>Shuffle &amp; restart</button>
              <button onClick={restart}>Back to top</button>
              <button
                className="link-btn"
                onClick={() => {
                  if (window.confirm('Clear all flash-card results?')) resetMarks()
                }}
              >
                Clear results
              </button>
            </div>
            <p className="reel-keys">↑ ↓ move · 1–4 answer · space flip · r retry</p>
          </div>
        </section>
      </div>
    </div>
  )
}
