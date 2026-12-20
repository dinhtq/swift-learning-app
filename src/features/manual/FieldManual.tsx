import { useState } from 'react'
import { allLessons, allQuizIds, modules } from '../../content'
import { LessonView } from '../../components/LessonView'
import { StepNav } from '../../components/StepNav'
import { useKeys } from '../../hooks/useKeys'
import { Icon } from '../../shell/icons'
import { play } from '../../sound/sfx'

interface Props {
  currentId: string
  completed: string[]
  quiz: Record<string, number>
  setQuiz: (id: string, v: number | undefined) => void
  toggleComplete: () => void
  go: (id: string) => void
  collapsed: boolean
  setCollapsed: (v: boolean) => void
  /** Set when the lesson was opened from a mission, so you can go straight back. */
  backLabel?: string
  back?: () => void
  reset: () => void
}

/** The curriculum: dossier-style index on the left, the lesson on the right. */
export function FieldManual(props: Props) {
  const { currentId, go, collapsed, setCollapsed } = props
  const [open, setOpen] = useState(false)
  const done = new Set(props.completed)
  const idx = allLessons.findIndex((l) => l.id === currentId)
  const lesson = allLessons[idx]
  const prev = allLessons[idx - 1]
  const next = allLessons[idx + 1]
  const quizCorrect = allLessons
    .flatMap((l) => l.blocks)
    .filter((b) => b.kind === 'quiz' && props.quiz[b.id] === b.answer).length

  const goTo = (id: string) => {
    play('move')
    setOpen(false)
    go(id)
  }

  useKeys({
    ArrowRight: () => next && goTo(next.id),
    ArrowLeft: () => prev && goTo(prev.id),
  })

  return (
    <div className={`manual ${collapsed ? 'is-collapsed' : ''}`}>
      <nav className={`sidebar ${open ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`} aria-label="Field Manual index">
        <div className="sidebar-head">
          <span className="display">Field manual</span>
          <button className="collapse-btn" onClick={() => setCollapsed(true)}>
            « Hide
          </button>
        </div>
        {modules.map((m, mi) => {
          const n = m.lessons.filter((l) => done.has(l.id)).length
          return (
            <div key={m.id} className="nav-module">
              <div className="nav-module-head display">
                <span>
                  {String(mi + 1).padStart(2, '0')} · {m.title}
                </span>
                <span className="nav-count">
                  {n}/{m.lessons.length}
                </span>
              </div>
              <ul>
                {m.lessons.map((l) => (
                  <li key={l.id}>
                    <button className={`nav-item ${l.id === currentId ? 'active' : ''}`} onClick={() => goTo(l.id)}>
                      <span className={`nav-dot ${done.has(l.id) ? 'done' : ''}`}>{done.has(l.id) ? '✓' : ''}</span>
                      {l.title}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
        <div className="sidebar-foot">
          <div>
            Quiz score: <strong>{quizCorrect}</strong> / {allQuizIds.length}
          </div>
          <button className="link-btn" onClick={props.reset}>
            Reset progress
          </button>
        </div>
      </nav>
      {open && <div className="scrim" onClick={() => setOpen(false)} />}

      <main className="main">
        <div className="manual-bar">
          <button className="manual-index-btn display" onClick={() => setOpen(true)}>
            <Icon name="index" size={16} /> Index
          </button>
          {props.back && (
            <button className="back-to-build display" onClick={props.back}>
              ‹ {props.backLabel ?? 'Back'}
            </button>
          )}
          {collapsed && <StepNav currentId={currentId} go={goTo} expand={() => setCollapsed(false)} />}
        </div>
        <LessonView
          key={lesson.id}
          lesson={lesson}
          dark
          quiz={props.quiz}
          setQuiz={props.setQuiz}
          completed={done.has(lesson.id)}
          toggleComplete={props.toggleComplete}
          prev={prev}
          next={next}
          go={goTo}
        />
      </main>
    </div>
  )
}
