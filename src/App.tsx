import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { allLessons } from './content'
import { FlashCards, type CardMark } from './components/FlashCards'
import { SyncStatus } from './components/SyncStatus'
import { missionProgress, missions, resumeMission, type Mission } from './content/build'
import { BriefingRoom } from './features/briefing-room/BriefingRoom'
import { FieldManual } from './features/manual/FieldManual'
import { Hub } from './features/hub/Hub'
import { CompleteOverlay, type Celebration } from './features/missions/CompleteOverlay'
import { MissionBriefing } from './features/missions/MissionBriefing'
import { MissionSelect } from './features/missions/MissionSelect'
import { useInputMode } from './hooks/useInputMode'
import { useKeys } from './hooks/useKeys'
import { hasProgress, type Progress } from './progress'
import { href, parseRoute, sectionOf, type Route } from './router'
import { HintBar, type Hint } from './shell/HintBar'
import { IconRail } from './shell/IconRail'
import { RankBadge } from './shell/RankBadge'
import { focusContent } from './shell/focusContent'
import { cycleSection, railItems } from './shell/sections'
import { defaultSoundPrefs, isPackId, play, setSoundPrefs, type SoundPrefs } from './sound/sfx'
import { SoundSettings } from './sound/SoundSettings'
import { statsFor } from './stats'
import { useSync } from './sync/useSync'
import './App.css'
import './shell/shell.css'
import './features/missions/missions.css'
import './features/briefing-room/briefing-room.css'
import './features/drills/drills.css'
import './features/hub/hub.css'
import './theme/restyle.css'

const STORE_KEY = 'swift-guide:v1'

function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(STORE_KEY)
    if (raw) return { completed: [], quiz: {}, ...JSON.parse(raw) }
  } catch {
    /* storage unavailable */
  }
  return { completed: [], quiz: {} }
}

const isBareHash = (h: string) => h === '' || h === '#' || h === '#/'

/**
 * The URL to start on. A bare link opens the Home hub for someone new, and
 * Mission Select (the old default) for anyone with progress. Uses replaceState
 * so Back doesn't bounce off the redirect.
 */
function initialHash(): string {
  const h = window.location.hash
  if (!isBareHash(h) || hasProgress(loadProgress())) return h
  const home = href.hub()
  window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${home}`)
  return home
}

/** Remember where you were: the last mission and the last lesson opened. */
function rememberRoute(p: Progress, r: Route): Progress {
  if (r.kind === 'mission' && p.buildLast !== r.id) return { ...p, buildLast: r.id }
  if (r.kind === 'lesson' && p.lastLesson !== r.id) return { ...p, lastLesson: r.id }
  return p
}

const toggleIn = (list: string[] | undefined, id: string) =>
  (list ?? []).includes(id) ? (list ?? []).filter((x) => x !== id) : [...(list ?? []), id]

const hintsFor: Record<Route['kind'], Hint[]> = {
  hub: [{ key: '↵', label: 'Start' }],
  missions: [
    { key: '←↑↓→', label: 'Navigate' },
    { key: '↵', label: 'Deploy' },
  ],
  mission: [
    { key: 'Space', label: 'Check' },
    { key: 'Esc', label: 'Back' },
  ],
  lesson: [
    { key: '← →', label: 'Prev / next' },
    { key: 'Esc', label: 'Back' },
  ],
  drills: [
    { key: '↑ ↓', label: 'Cards' },
    { key: '1–4', label: 'Answer' },
    { key: 'Space', label: 'Why' },
    { key: 'R', label: 'Retry' },
  ],
  'briefing-room': [
    { key: '↑ ↓', label: 'Scroll' },
    { key: 'Esc', label: 'Back' },
  ],
}

/** Shown on every screen, on the left of the hint bar. */
const globalHints: Hint[] = [
  { key: 'Q E', label: 'Section' },
  { key: 'M', label: 'Menu' },
]

/** A modal is up (deck library, sound panel, mission complete): global keys stand down. */
const modalOpen = () => !!document.querySelector('[role="dialog"]')

export default function App() {
  const [hash, setHash] = useState(initialHash)
  const route = useMemo(() => parseRoute(hash), [hash])
  const [progress, setProgress] = useState<Progress>(() => rememberRoute(loadProgress(), parseRoute(window.location.hash)))
  const sync = useSync(progress, setProgress)
  /** The mission a lesson was opened from, so Back returns there. */
  const [fromMission, setFromMission] = useState<string | null>(null)
  const [celebration, setCelebration] = useState<Celebration | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  useInputMode()

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(progress))
    } catch {
      /* ignore */
    }
  }, [progress])

  useEffect(() => {
    document.documentElement.dataset.theme = 'dark'
  }, [])

  const soundPrefs: SoundPrefs = {
    ...defaultSoundPrefs,
    ...progress.soundPrefs,
    pack: isPackId(progress.soundPrefs?.pack) ? progress.soundPrefs.pack : defaultSoundPrefs.pack,
    enabled: progress.sound ?? false,
  }
  // Keep the engine in step with saved prefs (runs before any click can play).
  setSoundPrefs(soundPrefs)

  useEffect(() => {
    const onHash = () => {
      const r = parseRoute(window.location.hash)
      setHash(window.location.hash)
      setProgress((p) => rememberRoute(p, r))
      if (r.kind !== 'lesson') setFromMission(null)
      setMenuOpen(false)
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])

  // Land keyboard users at the top of each new page once it has rendered (not on first load).
  const mounted = useRef(false)
  useEffect(() => {
    if (mounted.current) focusContent()
    mounted.current = true
  }, [hash])

  const navigate = useCallback((to: string) => {
    window.location.hash = to.replace(/^#/, '')
  }, [])

  // Derived state
  const stats = statsFor(progress)
  const checks = new Set(progress.build ?? [])
  const missionsDone = new Set(progress.buildMissions ?? [])
  const progressOf = (m: Mission) => missionProgress(m, checks, missionsDone)
  const resume = resumeMission((m) => progressOf(m).status, progress.buildLast)
  const lessonId = route.kind === 'lesson' ? route.id : (progress.lastLesson ?? allLessons[0].id)

  // Actions
  const toggleCheck = (key: string) => setProgress((p) => ({ ...p, build: toggleIn(p.build, key) }))
  const completeMission = (m: Mission) => {
    const before = stats.rank
    const next = { ...progress, buildMissions: [...(progress.buildMissions ?? []), m.id] }
    setProgress(next)
    setCelebration({ mission: m, before, after: statsFor(next).rank })
  }
  const reopenMission = (m: Mission) => {
    play('back')
    setProgress((p) => ({ ...p, buildMissions: (p.buildMissions ?? []).filter((x) => x !== m.id) }))
  }
  const toggleLesson = () => setProgress((p) => ({ ...p, completed: toggleIn(p.completed, lessonId) }))
  const setQuiz = (id: string, v: number | undefined) =>
    setProgress((p) => {
      const quiz = { ...p.quiz }
      if (v === undefined) delete quiz[id]
      else quiz[id] = v
      return { ...p, quiz }
    })
  const setCardMark = (id: string, mark: CardMark | undefined) =>
    setProgress((p) => {
      const cards = { ...(p.cards ?? {}) }
      if (mark) cards[id] = mark
      else delete cards[id]
      return { ...p, cards }
    })
  const resetLessons = () => {
    if (window.confirm('Reset lesson progress and quiz answers? Missions and cards are kept.'))
      setProgress((p) => ({ ...p, completed: [], quiz: {} }))
  }
  const openLessonFromMission = (id: string) => {
    setFromMission(route.kind === 'mission' ? route.id : null)
    navigate(href.lesson(id))
  }
  const back = () => {
    play('back')
    if (route.kind === 'lesson' && fromMission) navigate(href.mission(fromMission))
    else navigate(href.missions())
  }
  const changeSound = ({ enabled, ...rest }: SoundPrefs) => {
    setSoundPrefs({ enabled, ...rest })
    setProgress((p) => ({ ...p, sound: enabled, soundPrefs: rest }))
  }

  const items = railItems(lessonId)
  const switchSection = (step: 1 | -1) => {
    if (modalOpen()) return
    play('select')
    navigate(cycleSection(items, sectionOf(route), step).href)
  }
  const toggleMenu = () => {
    if (modalOpen()) return
    if (menuOpen) {
      play('back')
      setMenuOpen(false)
      if (document.querySelector('.rail')?.contains(document.activeElement)) focusContent()
    } else {
      play('move')
      // Opening from the keyboard: the menu moves focus to the current section.
      document.documentElement.dataset.input = 'keyboard'
      setMenuOpen(true)
    }
  }
  useKeys(
    { q: () => switchSection(-1), Q: () => switchSection(-1), e: () => switchSection(1), E: () => switchSection(1), m: toggleMenu, M: toggleMenu },
    !celebration,
  )

  useKeys(
    { Escape: back },
    !celebration && (route.kind === 'mission' || route.kind === 'briefing-room' || (route.kind === 'lesson' && !!fromMission)),
  )

  const fromMissionTitle = missions.find((m) => m.id === fromMission)?.title

  return (
    <div className={`shell is-${route.kind}`}>
      <a
        href="#main"
        className="skip-link display"
        onClick={(e) => {
          e.preventDefault()
          focusContent()
        }}
      >
        Skip to content
      </a>
      <IconRail items={items} active={sectionOf(route)} rank={stats.rank} open={menuOpen} setOpen={setMenuOpen} />

      <div className="shell-body" id="main">
        <div className="top-cluster">
          <RankBadge rank={stats.rank} compact />
          <SyncStatus sync={sync} />
          <SoundSettings prefs={soundPrefs} onChange={changeSound} />
        </div>

        {route.kind === 'hub' && (
          <div className="page">
            <Hub
              stats={stats}
              started={hasProgress(progress)}
              resume={resume}
              progressOf={progressOf}
              rail={items}
              navigate={navigate}
            />
          </div>
        )}
        {route.kind === 'missions' && (
          <div className="page">
            <MissionSelect
              progressOf={progressOf}
              resume={resume}
              stats={stats}
              onDeploy={(id) => navigate(href.mission(id))}
            />
          </div>
        )}
        {route.kind === 'mission' && (
          <div className="page">
            <MissionBriefing
              key={route.id}
              mission={missions.find((m) => m.id === route.id)!}
              checks={checks}
              progressOf={progressOf}
              resume={resume}
              toggleCheck={toggleCheck}
              complete={() => completeMission(missions.find((m) => m.id === route.id)!)}
              reopen={() => reopenMission(missions.find((m) => m.id === route.id)!)}
              openLesson={openLessonFromMission}
            />
          </div>
        )}
        {route.kind === 'lesson' && (
          <FieldManual
            currentId={lessonId}
            completed={progress.completed}
            quiz={progress.quiz}
            setQuiz={setQuiz}
            toggleComplete={toggleLesson}
            go={(id) => navigate(href.lesson(id))}
            collapsed={progress.navCollapsed ?? false}
            setCollapsed={(navCollapsed) => setProgress((p) => ({ ...p, navCollapsed }))}
            back={fromMission ? back : undefined}
            backLabel={fromMissionTitle ? `Back to ${fromMissionTitle}` : undefined}
            reset={resetLessons}
          />
        )}
        {route.kind === 'drills' && (
          <FlashCards
            marks={progress.cards ?? {}}
            setMark={setCardMark}
            resetMarks={() => setProgress((p) => ({ ...p, cards: {} }))}
            openLesson={(id) => navigate(href.lesson(id))}
          />
        )}
        {route.kind === 'briefing-room' && (
          <div className="page">
            <BriefingRoom />
          </div>
        )}
      </div>

      <HintBar global={globalHints} hints={hintsFor[route.kind]} />
      {celebration && <CompleteOverlay celebration={celebration} dismiss={() => setCelebration(null)} />}
    </div>
  )
}
