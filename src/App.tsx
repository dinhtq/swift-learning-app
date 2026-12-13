import { useCallback, useEffect, useMemo, useState } from 'react'
import { allLessons, allQuizIds, modules } from './content'
import { LessonView } from './components/LessonView'
import { SidebarRail } from './components/SidebarRail'
import './App.css'

const STORE_KEY = 'swift-guide:v1'

interface Progress {
  completed: string[]
  quiz: Record<string, number>
  theme?: 'light' | 'dark'
  navCollapsed?: boolean
}

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return { completed: [], quiz: {}, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable */
  }
  return { completed: [], quiz: {} }
}

function currentIdFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '')
  return allLessons.some((l) => l.id === id) ? id : allLessons[0].id
}

export default function App() {
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [currentId, setCurrentId] = useState(currentIdFromHash)
  const [navOpen, setNavOpen] = useState(false)

  const systemDark = useMemo(() => window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false, [])
  const dark = progress.theme ? progress.theme === 'dark' : systemDark

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(progress))
    } catch {
      /* ignore */
    }
  }, [progress])

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  }, [dark])

  useEffect(() => {
    const onHash = () => {
      setCurrentId(currentIdFromHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  const go = useCallback((id: string) => {
    window.location.hash = `/${id}`
    setNavOpen(false)
    window.scrollTo({ top: 0 })
  }, [])

  const idx = allLessons.findIndex((l) => l.id === currentId)
  const lesson = allLessons[idx]
  const prev = allLessons[idx - 1]
  const next = allLessons[idx + 1]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowRight' && next) go(next.id)
      if (e.key === 'ArrowLeft' && prev) go(prev.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, next, prev])

  const completedSet = new Set(progress.completed)
  const pct = Math.round((progress.completed.length / allLessons.length) * 100)
  const quizCorrect = allLessons
    .flatMap((l) => l.blocks)
    .filter((b) => b.kind === 'quiz' && progress.quiz[b.id] === b.answer).length

  const toggleComplete = () =>
    setProgress((p) => ({
      ...p,
      completed: p.completed.includes(currentId)
        ? p.completed.filter((x) => x !== currentId)
        : [...p.completed, currentId],
    }))

  const setQuiz = (id: string, v: number | undefined) =>
    setProgress((p) => {
      const quiz = { ...p.quiz }
      if (v === undefined) delete quiz[id]
      else quiz[id] = v
      return { ...p, quiz }
    })

  const reset = () => {
    if (window.confirm('Reset all progress and quiz answers?')) setProgress((p) => ({ completed: [], quiz: {}, theme: p.theme, navCollapsed: p.navCollapsed }))
  }

  const collapsed = progress.navCollapsed ?? false
  const setCollapsed = (navCollapsed: boolean) => setProgress((p) => ({ ...p, navCollapsed }))

  return (
    <div className="app">
      <header className="topbar">
        <button className="menu-btn" onClick={() => setNavOpen((o) => !o)} aria-label="Toggle lessons">
          ☰
        </button>
        <div className="brand">
          <span className="brand-mark" aria-hidden />
          Swift for UI Engineers
        </div>
        <div className="topbar-right">
          <div className="progress" title={`${progress.completed.length} of ${allLessons.length} lessons`}>
            <div className="progress-bar">
              <div style={{ width: `${pct}%` }} />
            </div>
            <span>{pct}%</span>
          </div>
          <button
            className="icon-btn"
            onClick={() => setProgress((p) => ({ ...p, theme: dark ? 'light' : 'dark' }))}
            aria-label="Toggle theme"
          >
            {dark ? '☀︎' : '☾'}
          </button>
        </div>
      </header>

      <div className="layout">
        {collapsed && (
          <SidebarRail currentId={currentId} completed={completedSet} go={go} expand={() => setCollapsed(false)} />
        )}
        <nav className={`sidebar ${navOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
          <button className="collapse-btn" onClick={() => setCollapsed(true)}>
            « Collapse
          </button>
          {modules.map((m, mi) => {
            const done = m.lessons.filter((l) => completedSet.has(l.id)).length
            return (
              <div key={m.id} className="nav-module">
                <div className="nav-module-head">
                  <span>
                    {mi + 1}. {m.title}
                  </span>
                  <span className="nav-count">
                    {done}/{m.lessons.length}
                  </span>
                </div>
                <ul>
                  {m.lessons.map((l) => (
                    <li key={l.id}>
                      <button
                        className={`nav-item ${l.id === currentId ? 'active' : ''}`}
                        onClick={() => go(l.id)}
                      >
                        <span className={`nav-dot ${completedSet.has(l.id) ? 'done' : ''}`}>
                          {completedSet.has(l.id) ? '✓' : ''}
                        </span>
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
            <button className="link-btn" onClick={reset}>
              Reset progress
            </button>
          </div>
        </nav>
        {navOpen && <div className="scrim" onClick={() => setNavOpen(false)} />}

        <main className="main">
          <LessonView
            key={lesson.id}
            lesson={lesson}
            dark={dark}
            quiz={progress.quiz}
            setQuiz={setQuiz}
            completed={completedSet.has(lesson.id)}
            toggleComplete={toggleComplete}
            prev={prev}
            next={next}
            go={go}
          />
        </main>
      </div>
    </div>
  )
}
