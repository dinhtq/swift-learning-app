import { useCallback, useEffect, useMemo, useState } from 'react'
import { allLessons, allQuizIds, modules } from './content'
import { LessonView } from './components/LessonView'
import { StepNav } from './components/StepNav'
import { BuildTrack } from './components/BuildTrack'
import { FlashCards, type CardMark } from './components/FlashCards'
import { cards } from './content/cards'
import { allBuildKeys, missionProgress, missions, parseBuildRoute, resumeMission } from './content/build'
import './App.css'

const STORE_KEY = 'swift-guide:v1'

interface Progress {
  completed: string[]
  quiz: Record<string, number>
  theme?: 'light' | 'dark'
  navCollapsed?: boolean
  /** Checked Build-track steps, as `missionId:step` keys. */
  build?: string[]
  /** Build missions marked complete. */
  buildMissions?: string[]
  /** The Build mission opened most recently, for "pick up where you left off". */
  buildLast?: string
  /** Flash-card marks by card id. */
  cards?: Record<string, CardMark>
}

/** Remember the Build mission in the URL as the one you left off on. */
function withLastMission(p: Progress, hash: string): Progress {
  const r = parseBuildRoute(hash)
  return r.kind === 'mission' && /^#\/?build\//.test(hash) && p.buildLast !== r.mission.id
    ? { ...p, buildLast: r.mission.id }
    : p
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

type View = 'lessons' | 'build' | 'cards'

const viewFromHash = (): View => {
  const h = window.location.hash
  if (/^#\/?build\b/.test(h)) return 'build'
  if (/^#\/?flash-cards\b/.test(h)) return 'cards'
  return 'lessons'
}

function currentIdFromHash() {
  const id = window.location.hash.replace(/^#\/?/, '')
  return allLessons.some((l) => l.id === id) ? id : allLessons[0].id
}

export default function App() {
  const [progress, setProgress] = useState<Progress>(() => withLastMission(loadProgress(), window.location.hash))
  const [currentId, setCurrentId] = useState(currentIdFromHash)
  const [navOpen, setNavOpen] = useState(false)
  const [view, setView] = useState<View>(viewFromHash)
  const [hash, setHash] = useState(window.location.hash)
  /** The Build page a lesson was opened from, so "Back" returns to that mission. */
  const [fromBuild, setFromBuild] = useState<string | null>(null)
  const buildRoute = useMemo(() => parseBuildRoute(hash), [hash])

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
      setView(viewFromHash())
      setHash(window.location.hash)
      setProgress((p) => withLastMission(p, window.location.hash))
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

  const goBuild = useCallback(() => {
    window.location.hash = '/build'
    setFromBuild(null)
    setNavOpen(false)
    window.scrollTo({ top: 0 })
  }, [])

  const goCards = useCallback(() => {
    window.location.hash = '/flash-cards'
    setFromBuild(null)
    setNavOpen(false)
  }, [])

  const openLesson = (id: string) => {
    setFromBuild(window.location.hash)
    go(id)
  }

  const backToBuild = () => {
    window.location.hash = fromBuild ?? '/build'
    setFromBuild(null)
  }

  const openLessonFromCards = (id: string) => {
    setFromBuild(null)
    go(id)
  }

  const showLessons = () => {
    setFromBuild(null)
    go(currentId)
  }

  const idx = allLessons.findIndex((l) => l.id === currentId)
  const lesson = allLessons[idx]
  const prev = allLessons[idx - 1]
  const next = allLessons[idx + 1]

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (view !== 'lessons') return
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || e.metaKey || e.ctrlKey) return
      if (e.key === 'ArrowRight' && next) go(next.id)
      if (e.key === 'ArrowLeft' && prev) go(prev.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go, next, prev, view])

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

  const buildChecks = progress.build ?? []
  const buildMissionsDone = progress.buildMissions ?? []
  const checkSet = new Set(buildChecks)
  const missionDoneSet = new Set(buildMissionsDone)
  const buildStepsDone = missions.reduce((n, m) => n + missionProgress(m, checkSet, missionDoneSet).checked, 0)
  const buildPct = Math.round((buildStepsDone / allBuildKeys.length) * 100)
  const resume = resumeMission((m) => missionProgress(m, checkSet, missionDoneSet).status, progress.buildLast)
  const toggleMission = (id: string) =>
    setProgress((p) => {
      const d = p.buildMissions ?? []
      return { ...p, buildMissions: d.includes(id) ? d.filter((x) => x !== id) : [...d, id] }
    })
  const toggleCheck = (key: string) =>
    setProgress((p) => {
      const b = p.build ?? []
      return { ...p, build: b.includes(key) ? b.filter((x) => x !== key) : [...b, key] }
    })

  const cardMarks = progress.cards ?? {}
  const knownCards = cards.filter((c) => cardMarks[c.id] === 'known').length
  const cardsPct = Math.round((knownCards / cards.length) * 100)
  const setCardMark = (id: string, mark: CardMark | undefined) =>
    setProgress((p) => {
      const next = { ...(p.cards ?? {}) }
      if (mark) next[id] = mark
      else delete next[id]
      return { ...p, cards: next }
    })
  const resetCardMarks = () => setProgress((p) => ({ ...p, cards: {} }))

  const reset = () => {
    if (window.confirm('Reset all progress and quiz answers?'))
      setProgress((p) => ({ completed: [], quiz: {}, theme: p.theme, navCollapsed: p.navCollapsed, build: p.build, buildMissions: p.buildMissions, buildLast: p.buildLast, cards: p.cards }))
  }

  const shownPct = view === 'build' ? buildPct : view === 'cards' ? cardsPct : pct

  const collapsed = progress.navCollapsed ?? false
  const setCollapsed = (navCollapsed: boolean) => setProgress((p) => ({ ...p, navCollapsed }))

  return (
    <div className="app">
      <header className="topbar">
        {view === 'lessons' && (
          <button className="menu-btn" onClick={() => setNavOpen((o) => !o)} aria-label="Toggle lessons">
            ☰
          </button>
        )}
        <div className="brand">
          <span className="brand-mark" aria-hidden />
          <span className="brand-text">Swift for UI Engineers</span>
        </div>
        <div className="view-switch" role="tablist" aria-label="Learning mode">
          <button
            role="tab"
            aria-selected={view === 'lessons'}
            className={view === 'lessons' ? 'is-active' : ''}
            onClick={showLessons}
          >
            Curriculum
          </button>
          <button
            role="tab"
            aria-selected={view === 'build'}
            className={view === 'build' ? 'is-active' : ''}
            onClick={goBuild}
          >
            Build
          </button>
          <button
            role="tab"
            aria-selected={view === 'cards'}
            className={view === 'cards' ? 'is-active' : ''}
            onClick={goCards}
          >
            Cards
          </button>
        </div>
        {view === 'lessons' && collapsed && (
          <StepNav currentId={currentId} go={go} expand={() => setCollapsed(false)} />
        )}
        <div className="topbar-right">
          <div
            className="progress"
            title={
              view === 'build'
                ? `${missionDoneSet.size} of ${missions.length} missions complete · ${buildStepsDone} of ${allBuildKeys.length} steps`
                : view === 'cards'
                  ? `${knownCards} of ${cards.length} cards known`
                  : `${progress.completed.length} of ${allLessons.length} lessons`
            }
          >
            <div className="progress-bar">
              <div style={{ width: `${shownPct}%` }} />
            </div>
            <span>{shownPct}%</span>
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
        {view === 'lessons' && (
          <nav className={`sidebar ${navOpen ? 'open' : ''} ${collapsed ? 'collapsed' : ''}`}>
            <button className="collapse-btn" onClick={() => setCollapsed(true)}>
              « Collapse
            </button>
            <button className="nav-build-btn" onClick={goBuild}>
              <span className="nav-build-icon" aria-hidden>
                ▶
              </span>
              <span>
                <strong>Build track</strong>
                <small>{resume ? `Next: ${resume.title}` : 'All missions complete'}</small>
              </span>
              <span className="nav-count">{buildPct}%</span>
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
                        <button className={`nav-item ${l.id === currentId ? 'active' : ''}`} onClick={() => go(l.id)}>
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
        )}
        {view === 'lessons' && navOpen && <div className="scrim" onClick={() => setNavOpen(false)} />}

        <main className={`main ${view === 'cards' ? 'main-reels' : ''}`}>
          {view === 'cards' ? (
            <FlashCards
              marks={cardMarks}
              setMark={setCardMark}
              resetMarks={resetCardMarks}
              openLesson={openLessonFromCards}
            />
          ) : view === 'build' ? (
            <BuildTrack
              route={buildRoute}
              checks={buildChecks}
              missionsDone={buildMissionsDone}
              lastMission={progress.buildLast}
              toggleCheck={toggleCheck}
              toggleMission={toggleMission}
              openLesson={openLesson}
            />
          ) : (
            <>
              {fromBuild && (
                <button className="back-to-build" onClick={backToBuild}>
                  ← Back to {fromBuild && parseBuildRoute(fromBuild).kind === 'mission' ? 'mission' : 'Build track'}
                </button>
              )}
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
            </>
          )}
        </main>
      </div>
    </div>
  )
}
