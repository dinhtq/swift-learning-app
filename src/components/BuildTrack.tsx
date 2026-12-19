import type { ReactNode } from 'react'
import { allLessons } from '../content'
import { bets, buildLoop, guardrails, missionKeys, missions, persona } from '../content/build'
import { Inline } from './Inline'

interface Props {
  checks: string[]
  toggleCheck: (key: string) => void
  openLesson: (id: string) => void
}

const lessonTitle = new Map(allLessons.map((l) => [l.id, l.title]))
const betTitle = new Map(bets.map((b) => [b.id, b.title]))

function scrollToBet(id: number) {
  document.getElementById(`bet-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
}

export function BuildTrack({ checks, toggleCheck, openLesson }: Props) {
  const done = new Set(checks)
  const nextMission = missions.find((m) => missionKeys(m).some((k) => !done.has(k)))

  const check = (id: string, children: ReactNode) => (
    <li key={id} className={`build-check ${done.has(id) ? 'is-done' : ''}`}>
      <label>
        <input type="checkbox" checked={done.has(id)} onChange={() => toggleCheck(id)} />
        <span>{children}</span>
      </label>
    </li>
  )

  return (
    <article className="lesson build">
      <header className="lesson-head">
        <div className="eyebrow">Build track · counter-adversary command</div>
        <h1>Learn by shipping</h1>
        <p className="lead">
          Build a phone-first command app for an intel leader who oversees AI agents and human hunters. Ship one
          screen at a time, and open a lesson only when you get stuck. Each mission ends with something running on a
          real device.
        </p>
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

      {missions.map((m, mi) => {
        const keys = missionKeys(m)
        const count = keys.filter((k) => done.has(k)).length
        const complete = count === keys.length
        const isNext = m === nextMission
        return (
          <section
            key={m.id}
            id={`mission-${m.id}`}
            className={`mission ${complete ? 'is-complete' : ''} ${isNext ? 'is-next' : ''}`}
          >
            <div className="mission-head">
              <div>
                <div className="block-label">
                  Mission {mi + 1}
                  {isNext && <span className="mission-badge">Up next</span>}
                  {complete && <span className="mission-badge done">Shipped ✓</span>}
                </div>
                <h2>{m.title}</h2>
                {m.bets.length > 0 && (
                  <div className="bet-tags">
                    {m.bets.map((id) => (
                      <button key={id} className="bet-tag" onClick={() => scrollToBet(id)}>
                        Bet {id} · {betTitle.get(id)}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <span className="nav-count">
                {count}/{keys.length}
              </span>
            </div>
            <p className="prose">
              <Inline text={m.goal} />
            </p>

            <div className="mission-sub">Sketch it first</div>
            <ul className="build-checks">{check(`${m.id}:sketch`, <Inline text={m.sketch} />)}</ul>

            <div className="mission-sub">Build it ugly</div>
            <ul className="build-checks">{m.build.map((s, i) => check(`${m.id}:${i}`, <Inline text={s} />))}</ul>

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
          </section>
        )
      })}
    </article>
  )
}
