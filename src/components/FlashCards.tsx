import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { cards, decks, type SubDeckId } from '../content/cards'
import { CardPrompt } from './CardPrompt'
import { CodeBlock } from './CodeBlock'
import { Inline } from './Inline'
import { buildQueue, scheduleReview, shuffled, type Slot } from './reviewQueue'
import { cardsIn, summaryLabel } from './deckSelection'
import { DeckLibrary, type RunChoice } from './DeckLibrary'
import { hasSavedRun, loadRun, saveRun } from './savedRun'

/** `known` = answered right, `again` = answered wrong (review it). */
export type CardMark = 'known' | 'again'

const deckById = Object.fromEntries(decks.map((d) => [d.id, d]))
const cardById = new Map(cards.map((c) => [c.id, c]))
const KEYS = ['1', '2', '3', '4']

/**
 * Reels-style multiple-choice cards: one full-height card per screen,
 * vertical scroll-snap between cards. Pick an option and the card flips
 * to show whether you were right and why. Missed cards come back a few
 * cards later (see reviewQueue.ts).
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
  /** How the page was left last time. */
  const [saved] = useState(loadRun)
  const [selectedDecks, setSelectedDecks] = useState<SubDeckId[]>(saved.decks)
  /** The deck library opens on first visit, and from the toolbar or the end card. */
  const [libraryOpen, setLibraryOpen] = useState(() => !hasSavedRun())
  const [hideKnown, setHideKnown] = useState(saved.hideKnown)
  const [order, setOrder] = useState<string[]>(saved.order)
  /** The run: one slot per card, plus a repeat slot for each miss. */
  const [queue, setQueue] = useState<Slot[]>(saved.queue)
  /** This run's picks: slot key → original option index. */
  const [picked, setPicked] = useState<Record<string, number>>(saved.picked)
  /** This run's first and latest result for each answered card. */
  const [results, setResults] = useState<Record<string, { first: boolean; last: boolean }>>(saved.results)
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set(saved.flipped))
  const [active, setActive] = useState(saved.active)
  const scroller = useRef<HTMLDivElement>(null)
  const flipTimers = useRef(new Map<string, number>())

  // Snapshot of known cards when "Hide known" is turned on, so answering doesn't yank cards away.
  const [hiddenSnapshot, setHiddenSnapshot] = useState<Set<string>>(() => new Set(saved.hidden))

  // Jump straight back to the card you were on, before the first paint.
  useLayoutEffect(() => {
    const el = scroller.current
    el?.scrollTo({ top: saved.active * el.clientHeight, behavior: 'instant' })
  }, [saved])

  useEffect(() => {
    saveRun({
      decks: selectedDecks,
      hideKnown,
      hidden: [...hiddenSnapshot],
      order,
      queue,
      picked,
      results,
      flipped: [...flipped],
      active,
      activeKey: queue[active]?.key ?? null,
    })
  }, [selectedDecks, hideKnown, hiddenSnapshot, order, queue, picked, results, flipped, active])

  useEffect(() => {
    const timers = flipTimers.current
    return () => timers.forEach((t) => clearTimeout(t))
  }, [])

  /** Start a fresh run, optionally with new decks, order or set of hidden cards. */
  const restart = (next: { decks?: SubDeckId[]; order?: string[]; hidden?: Set<string> } = {}) => {
    const picked = next.decks ?? selectedDecks
    const hidden = next.hidden ?? (hideKnown ? hiddenSnapshot : new Set<string>())
    const run = (next.order ?? order)
      .map((id) => cardById.get(id)!)
      .filter((c) => picked.includes(c.subdeck) && !hidden.has(c.id))
    flipTimers.current.forEach((t) => clearTimeout(t))
    flipTimers.current.clear()
    scroller.current?.scrollTo({ top: 0 })
    setActive(0)
    setFlipped(new Set())
    setPicked({})
    setResults({})
    setQueue(buildQueue(run))
  }

  const startFromLibrary = (choice: RunChoice) => {
    const known = new Set(Object.keys(marks).filter((id) => marks[id] === 'known'))
    const hidden = choice.hideKnown ? known : new Set<string>()
    const nextOrder = choice.shuffle ? shuffled(order) : order
    setSelectedDecks(choice.decks)
    setHideKnown(choice.hideKnown)
    setHiddenSnapshot(hidden)
    setOrder(nextOrder)
    restart({ decks: choice.decks, order: nextOrder, hidden })
    setLibraryOpen(false)
  }

  const toggleHideKnown = () => {
    const known = new Set(Object.keys(marks).filter((id) => marks[id] === 'known'))
    setHiddenSnapshot(known)
    setHideKnown(!hideKnown)
    restart({ hidden: hideKnown ? new Set() : known })
  }

  const shuffle = () => {
    const next = shuffled(order)
    setOrder(next)
    restart({ order: next })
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
    (key: string, on: boolean) =>
      setFlipped((f) => {
        const n = new Set(f)
        if (on) n.add(key)
        else n.delete(key)
        return n
      }),
    [],
  )

  const choose = useCallback(
    (slot: Slot, optionIndex: number) => {
      if (picked[slot.key] !== undefined) return
      const card = cardById.get(slot.cardId)!
      const right = optionIndex === card.answer
      setPicked((p) => ({ ...p, [slot.key]: optionIndex }))
      setResults((r) => ({ ...r, [card.id]: { first: r[card.id]?.first ?? right, last: right } }))
      setMark(card.id, right ? 'known' : 'again')
      if (!right) {
        const options = shuffled(slot.options)
        setQueue((q) => scheduleReview(q, slot.key, options, (key) => picked[key] !== undefined))
      }
      // Let the right/wrong colours register before flipping to the explanation.
      flipTimers.current.set(
        slot.key,
        window.setTimeout(() => setFlip(slot.key, true), 750),
      )
    },
    [picked, setMark, setFlip],
  )

  const retry = useCallback(
    (slot: Slot) => {
      clearTimeout(flipTimers.current.get(slot.key))
      setFlip(slot.key, false)
      setPicked((p) => {
        const n = { ...p }
        delete n[slot.key]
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
      const slot = queue[active]
      if (['ArrowDown', 'j', 'PageDown'].includes(e.key)) {
        e.preventDefault()
        scrollToIndex(Math.min(active + 1, queue.length))
      } else if (['ArrowUp', 'k', 'PageUp'].includes(e.key)) {
        e.preventDefault()
        scrollToIndex(Math.max(active - 1, 0))
      } else if (!slot) {
        return
      } else if (KEYS.includes(e.key)) {
        const pos = KEYS.indexOf(e.key)
        if (pos < slot.options.length) choose(slot, slot.options[pos])
      } else if (e.key === ' ' && picked[slot.key] !== undefined && t.tagName !== 'BUTTON') {
        e.preventDefault()
        setFlip(slot.key, !flipped.has(slot.key))
      } else if (e.key === 'r') retry(slot)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [queue, active, scrollToIndex, choose, picked, flipped, setFlip, retry])

  const knownCount = cards.filter((c) => marks[c.id] === 'known').length
  const againCount = cards.filter((c) => marks[c.id] === 'again').length
  const answeredCards = Object.values(results)
  const firstTryRight = answeredCards.filter((r) => r.first).length
  const missed = answeredCards.filter((r) => !r.first)
  const gotBack = missed.filter((r) => r.last).length

  return (
    <div className="reels-page">
      {libraryOpen && (
        <DeckLibrary
          marks={marks}
          initial={{ decks: selectedDecks, hideKnown }}
          onStart={startFromLibrary}
          onClose={() => setLibraryOpen(false)}
        />
      )}
      <div className="reels-toolbar">
        <button className="reels-decks-btn" onClick={() => setLibraryOpen(true)}>
          <span aria-hidden>🗂</span> {summaryLabel(selectedDecks)}
          <small>{cardsIn(selectedDecks, cards).length} cards</small>
        </button>
        <div className="reels-actions">
          <button className={hideKnown ? 'is-active' : ''} onClick={toggleHideKnown} aria-pressed={hideKnown}>
            Hide known
          </button>
          <button onClick={shuffle}>Shuffle</button>
        </div>
      </div>

      <div className="reels" ref={scroller} onScroll={onScroll} tabIndex={-1}>
        {queue.map((slot, i) => {
          const card = cardById.get(slot.cardId)!
          const choice = picked[slot.key]
          const answered = choice !== undefined
          const correct = choice === card.answer
          const isFlipped = flipped.has(slot.key)
          const isRepeat = slot.attempt > 0
          const d = deckById[card.deck]
          const count = (
            <span className="reel-count">
              {isRepeat && <span className="reel-again">↻ Again</span>}
              {i + 1} / {queue.length}
            </span>
          )
          return (
            <section
              className="reel"
              key={slot.key}
              aria-label={`Card ${i + 1} of ${queue.length}${isRepeat ? ', again' : ''}`}
            >
              <div className={`reel-card deck-${card.deck} ${isFlipped ? 'is-flipped' : ''}`}>
                <div className="reel-flip">
                  <div className="reel-face reel-front" aria-hidden={isFlipped}>
                    <div className="reel-meta">
                      <span className="reel-deck">
                        {d.emoji} {d.title}
                      </span>
                      {count}
                    </div>
                    <CardPrompt front={card.front} />
                    <ol className="reel-options">
                      {slot.options.map((oi, pos) => {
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
                              onClick={() => choose(slot, oi)}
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
                    <button className="rail-btn" onClick={() => setFlip(slot.key, !isFlipped)} title="Flip (space)">
                      <span aria-hidden>⇄</span>
                      <small>{isFlipped ? 'Question' : 'Why'}</small>
                    </button>
                  )}
                  {answered && (
                    <button className="rail-btn" onClick={() => retry(slot)} title="Try again (r)">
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
            <p className="reel-prompt">{queue.length ? "That's the stack 🎉" : 'Nothing left here 🎉'}</p>
            {answeredCards.length > 0 && (
              <p className="reel-stats">
                First try: <strong>{firstTryRight}</strong> / {answeredCards.length} right
              </p>
            )}
            {missed.length > 0 && (
              <p className="reel-stats">
                Missed <strong>{missed.length}</strong> · got <strong>{gotBack}</strong> back
              </p>
            )}
            <p className="reel-stats">
              Overall: <strong>{knownCount}</strong> known · <strong>{againCount}</strong> to review ·{' '}
              {cards.length} total
            </p>
            <div className="reel-end-actions">
              <button onClick={() => setLibraryOpen(true)}>Pick decks</button>
              <button onClick={shuffle}>Shuffle &amp; restart</button>
              <button onClick={() => restart()}>Back to top</button>
              <button
                className="link-btn"
                onClick={() => {
                  if (!window.confirm('Clear all flash-card results?')) return
                  resetMarks()
                  restart()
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
