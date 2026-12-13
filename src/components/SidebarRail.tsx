import { useEffect, useRef } from 'react'
import { allLessons, modules } from '../content'

interface Props {
  currentId: string
  completed: Set<string>
  go: (id: string) => void
  expand: () => void
}

/** Collapsed sidebar: shows where you are in the syllabus and lets you step through it. */
export function SidebarRail({ currentId, completed, go, expand }: Props) {
  const listRef = useRef<HTMLDivElement>(null)
  const idx = allLessons.findIndex((l) => l.id === currentId)
  const prev = allLessons[idx - 1]
  const next = allLessons[idx + 1]

  // Keep the current step in view. Scrolls only the rail's list, never the page.
  useEffect(() => {
    const list = listRef.current
    const active = list?.querySelector<HTMLElement>('[aria-current="step"]')
    if (!list || !active) return
    const l = list.getBoundingClientRect()
    const a = active.getBoundingClientRect()
    list.scrollTop += a.top - l.top - (l.height - a.height) / 2
  }, [currentId])

  return (
    <nav className="rail" aria-label="Syllabus steps">
      <button className="rail-btn" onClick={expand} aria-label="Expand sidebar" title="Expand sidebar">
        »
      </button>
      <div className="rail-count" aria-live="polite">
        <strong>{idx + 1}</strong>
        <span>of {allLessons.length}</span>
      </div>
      <button
        className="rail-btn"
        onClick={() => prev && go(prev.id)}
        disabled={!prev}
        aria-label="Previous step"
        title={prev ? `Previous: ${prev.title}` : undefined}
      >
        ▲
      </button>
      <div className="rail-list" ref={listRef}>
        {modules.map((m, mi) => (
          <div key={m.id} className="rail-module">
            <div className="rail-module-label" title={m.title}>
              M{mi + 1}
            </div>
            {m.lessons.map((l) => {
              const n = allLessons.findIndex((x) => x.id === l.id) + 1
              const active = l.id === currentId
              const done = completed.has(l.id)
              return (
                <button
                  key={l.id}
                  className={`rail-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}
                  onClick={() => go(l.id)}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Step ${n}: ${l.title}${done ? ' (completed)' : ''}`}
                  title={`${n}. ${l.title}`}
                >
                  {n}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <button
        className="rail-btn"
        onClick={() => next && go(next.id)}
        disabled={!next}
        aria-label="Next step"
        title={next ? `Next: ${next.title}` : undefined}
      >
        ▼
      </button>
    </nav>
  )
}
