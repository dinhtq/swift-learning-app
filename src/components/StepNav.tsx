import { allLessons, modules } from '../content'

interface Props {
  currentId: string
  go: (id: string) => void
  expand: () => void
}

/** Shown in the top bar while the sidebar is collapsed: reopen button, where you are, and prev/next. */
export function StepNav({ currentId, go, expand }: Props) {
  const idx = allLessons.findIndex((l) => l.id === currentId)
  const lesson = allLessons[idx]
  const prev = allLessons[idx - 1]
  const next = allLessons[idx + 1]
  const moduleIdx = modules.findIndex((m) => m.id === lesson.moduleId)

  return (
    <div className="step-nav" role="group" aria-label="Lesson navigation">
      <button className="step-btn" onClick={expand} aria-label="Open sidebar" title="Open sidebar">
        ☰
      </button>
      <button
        className="step-btn"
        onClick={() => prev && go(prev.id)}
        disabled={!prev}
        aria-label="Previous step"
        title={prev ? `Previous: ${prev.title}` : undefined}
      >
        ‹
      </button>
      <div className="step-info" aria-live="polite">
        <span className="step-title">{lesson.title}</span>
        <span className="step-meta">
          Module {moduleIdx + 1} · {lesson.moduleTitle} · Step {idx + 1} of {allLessons.length}
        </span>
      </div>
      <button
        className="step-btn"
        onClick={() => next && go(next.id)}
        disabled={!next}
        aria-label="Next step"
        title={next ? `Next: ${next.title}` : undefined}
      >
        ›
      </button>
    </div>
  )
}
