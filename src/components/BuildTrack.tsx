import type { ReactNode } from 'react'
import { allLessons } from '../content'
import {
  bets,
  buildLoop,
  guardrails,
  missionHref,
  missionKeys,
  missionProgress,
  missions,
  persona,
  resumeMission,
  type BuildRoute,
  type Mission,
  type MissionProgress,
} from '../content/build'
import { Inline } from './Inline'

interface Props {
  route: BuildRoute
  checks: string[]
  /** Ids of missions marked complete. */
  missionsDone: string[]
  /** Id of the last mission opened. */
  lastMission?: string
  toggleCheck: (key: string) => void
  toggleMission: (id: string) => void
  openLesson: (id: string) => void
}

const lessonTitle = new Map(allLessons.map((l) => [l.id, l.title]))
const betById = new Map(bets.map((b) => [b.id, b]))

const statusLabel = { todo: 'Not started', active: 'In progress', done: 'Complete' } as const

export function BuildTrack(props: Props) {
  const { route } = props
  const checks = new Set(props.checks)
  const done = new Set(props.missionsDone)
  const progressOf = (m: Mission) => missionProgress(m, checks, done)

  return (
    <article className="lesson build">
      <nav className="build-tabs" role="tablist" aria-label="Build track sections">
        <a role="tab" href="#/build" aria-selected={route.kind !== 'strategy'} className={route.kind !== 'strategy' ? 'is-active' : ''}>
          Missions
          <span className="nav-count">
            {done.size}/{missions.length}
          </span>
        </a>
        <a role="tab" href="#/build/strategy" aria-selected={route.kind === 'strategy'} className={route.kind === 'strategy' ? 'is-active' : ''}>
          Strategy
        </a>
      </nav>

      {route.kind === 'strategy' ? (
        <Strategy />
      ) : route.kind === 'mission' ? (
        <MissionPage {...props} mission={route.mission} checkSet={checks} progressOf={progressOf} />
      ) : (
        <Overview done={done} lastMission={props.lastMission} progressOf={progressOf} />
      )}
    </article>
  )
}

function Overview({
  done,
  lastMission,
  progressOf,
}: {
  done: Set<string>
  lastMission?: string
  progressOf: (m: Mission) => MissionProgress
}) {
  const resume = resumeMission((m) => progressOf(m).status, lastMission)
  const resumeProgress = resume && progressOf(resume)
  const started = missions.some((m) => progressOf(m).status !== 'todo')

  return (
    <>
      <header className="lesson-head">
        <div className="eyebrow">Build track · counter-adversary command</div>
        <h1>Learn by shipping</h1>
        <p className="lead">
          Build a phone-first command app for an intel leader who oversees AI agents and human hunters. One mission is
          one screen, running on a real device. Open a lesson only when you get stuck.
        </p>
      </header>

      {resume && resumeProgress ? (
        <a className="resume-card" href={missionHref(resume.id)}>
          <span className="block-label">{started ? 'Pick up where you left off' : 'Start here'}</span>
          <strong>
            Mission {missions.indexOf(resume) + 1} · {resume.title}
          </strong>
          <span className="resume-meta">
            {resumeProgress.checked}/{resumeProgress.total} steps
            <ProgressBar p={resumeProgress} />
          </span>
          <span className="resume-cta">{started ? 'Continue' : 'Start'} →</span>
        </a>
      ) : (
        <div className="resume-card is-finished">
          <span className="block-label">All missions complete</span>
          <strong>You shipped all {missions.length}. Time to pitch it.</strong>
        </div>
      )}

      <div className="mission-sub">
        Missions · {done.size} of {missions.length} complete
      </div>
      <ol className="mission-grid">
        {missions.map((m, i) => {
          const p = progressOf(m)
          const here = m === resume
          return (
            <li key={m.id}>
              <a className={`mission-card is-${p.status} ${here ? 'is-here' : ''}`} href={missionHref(m.id)}>
                <span className="mission-card-top">
                  <span className={`mission-num is-${p.status}`}>{p.status === 'done' ? '✓' : i + 1}</span>
                  <StatusPill status={p.status} />
                  {here && <span className="mission-badge">You’re here</span>}
                </span>
                <strong>{m.title}</strong>
                <span className="mission-card-goal">
                  <Inline text={m.goal} />
                </span>
                <span className="mission-card-foot">
                  <ProgressBar p={p} />
                  <span>
                    {p.checked}/{p.total}
                  </span>
                </span>
              </a>
            </li>
          )
        })}
      </ol>
      <p className="build-foot-note">
        Why these missions? See <a href="#/build/strategy">Strategy</a> for who the app is for and the bets it makes.
      </p>
    </>
  )
}

function MissionPage({
  mission: m,
  checkSet: checks,
  progressOf,
  toggleCheck,
  toggleMission,
  openLesson,
}: Props & {
  mission: Mission
  checkSet: Set<string>
  progressOf: (m: Mission) => MissionProgress
}) {
  const i = missions.indexOf(m)
  const prev = missions[i - 1]
  const next = missions[i + 1]
  const p = progressOf(m)
  const isDone = p.status === 'done'
  const allChecked = missionKeys(m).every((k) => checks.has(k))

  const check = (id: string, children: ReactNode) => {
    const on = isDone || checks.has(id)
    return (
      <li key={id} className={`build-check ${on ? 'is-done' : ''}`}>
        <label>
          <input type="checkbox" checked={on} disabled={isDone} onChange={() => toggleCheck(id)} />
          <span>{children}</span>
        </label>
      </li>
    )
  }

  return (
    <>
      <ol className="mission-stepper" aria-label="Missions">
        {missions.map((x, xi) => {
          const s = progressOf(x).status
          return (
            <li key={x.id}>
              <a
                href={missionHref(x.id)}
                className={`mission-num is-${s} ${x === m ? 'is-current' : ''}`}
                aria-current={x === m ? 'page' : undefined}
                title={`${xi + 1}. ${x.title} · ${statusLabel[s]}`}
              >
                {s === 'done' ? '✓' : xi + 1}
              </a>
            </li>
          )
        })}
      </ol>

      <section id={`mission-${m.id}`} className={`mission mission-page is-${p.status}`}>
        <div className="mission-head">
          <div>
            <div className="block-label">
              Mission {i + 1} of {missions.length}
              <StatusPill status={p.status} />
            </div>
            <h1 className="mission-title">{m.title}</h1>
            {m.bets.length > 0 && (
              <div className="bet-tags">
                {m.bets.map((id) => (
                  <span key={id} className="bet-tag" title={betById.get(id)?.body}>
                    Bet {id} · {betById.get(id)?.title}
                  </span>
                ))}
              </div>
            )}
          </div>
          <span className="nav-count">
            {p.checked}/{p.total}
          </span>
        </div>
        <ProgressBar p={p} />
        <p className="prose">
          <Inline text={m.goal} />
        </p>

        <div className="mission-sub">Sketch it first</div>
        <ul className="build-checks">{check(`${m.id}:sketch`, <Inline text={m.sketch} />)}</ul>

        <div className="mission-sub">Build it ugly</div>
        <ul className="build-checks">{m.build.map((s, si) => check(`${m.id}:${si}`, <Inline text={s} />))}</ul>

        <div className="mission-sub">Polish one thing</div>
        <ul className="build-checks">{check(`${m.id}:polish`, <Inline text={m.polish} />)}</ul>

        <div className="mission-sub">Stuck? Open just this</div>
        <div className="concept-chips">
          {m.concepts.map((c) => (
            <button key={c.lesson} className="concept-chip" onClick={() => openLesson(c.lesson)}>
              <strong>{lessonTitle.get(c.lesson)}</strong>
              <span>
                <Inline text={c.why} />
              </span>
            </button>
          ))}
        </div>

        {m.beyond && (
          <p className="mission-beyond">
            <Inline text={m.beyond} />
          </p>
        )}

        <div className="mission-done">
          <strong>Done when:</strong> <Inline text={m.doneWhen} />
        </div>

        <div className={`mission-complete ${isDone ? 'is-done' : allChecked ? 'is-ready' : ''}`}>
          {isDone ? (
            <>
              <span>✓ Mission complete</span>
              <button className="link-btn" onClick={() => toggleMission(m.id)}>
                Reopen
              </button>
            </>
          ) : (
            <>
              <span>{allChecked ? 'Every step is checked. Ship it?' : 'Finished, even if you skipped a step?'}</span>
              <button className="complete-btn" onClick={() => toggleMission(m.id)}>
                Mark mission complete
              </button>
            </>
          )}
        </div>
      </section>

      <nav className="mission-pager">
        {prev ? (
          <a href={missionHref(prev.id)}>
            <small>← Previous</small>
            {prev.title}
          </a>
        ) : (
          <a href="#/build">
            <small>← Back</small>
            All missions
          </a>
        )}
        {next ? (
          <a href={missionHref(next.id)} className={isDone ? 'is-primary' : ''}>
            <small>Next →</small>
            {next.title}
          </a>
        ) : (
          <a href="#/build">
            <small>Done →</small>
            All missions
          </a>
        )}
      </nav>
    </>
  )
}

function Strategy() {
  return (
    <>
      <header className="lesson-head">
        <div className="eyebrow">Build track · strategy</div>
        <h1>Who it’s for, and where it’s going</h1>
        <p className="lead">The persona and the bets behind every mission, plus the loop and the rules the demo follows.</p>
      </header>

      <section className="persona">
        <div className="block-label">Who it’s for</div>
        <strong className="persona-role">{persona.role}</strong>
        <p>{persona.summary}</p>
        <ul className="persona-questions">
          {persona.questions.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
      </section>

      <div className="mission-sub">Where the puck is going · your bets, not facts</div>
      <ol className="build-loop bets">
        {bets.map((b) => (
          <li key={b.id} id={`bet-${b.id}`}>
            <span className="build-loop-n">{b.id}</span>
            <strong>{b.title}</strong>
            <span>{b.body}</span>
          </li>
        ))}
      </ol>

      <div className="mission-sub">The loop</div>
      <ol className="build-loop">
        {buildLoop.map((s, i) => (
          <li key={s.title}>
            <span className="build-loop-n">{i + 1}</span>
            <strong>{s.title}</strong>
            <span>{s.body}</span>
          </li>
        ))}
      </ol>

      <aside className="callout callout-tip">
        <div className="callout-title">Side quest: steal like an artist</div>
        <div>
          Pick an app whose craft you admire, rebuild one of its screens pixel for pixel, then swap in your threat data.
          Copying great work is the fastest way to train your eye and learn the APIs behind the polish.
        </div>
      </aside>

      <aside className="callout callout-info">
        <div className="callout-title">Demo rules</div>
        <ul className="guardrails">
          {guardrails.map((g) => (
            <li key={g}>
              <Inline text={g} />
            </li>
          ))}
        </ul>
      </aside>
    </>
  )
}

function StatusPill({ status }: { status: MissionProgress['status'] }) {
  return <span className={`status-pill is-${status}`}>{statusLabel[status]}</span>
}

function ProgressBar({ p }: { p: MissionProgress }) {
  return (
    <span className={`mini-bar is-${p.status}`} aria-hidden>
      <span style={{ width: `${(p.checked / p.total) * 100}%` }} />
    </span>
  )
}
