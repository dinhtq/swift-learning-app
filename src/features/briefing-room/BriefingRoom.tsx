import { Inline } from '../../components/Inline'
import { bets, buildLoop, guardrails, persona } from '../../content/build'
import { HudFrame } from '../../shell/HudFrame'
import { PageHeader } from '../../shell/PageHeader'

/** Who the app is for, the bets behind each mission, the loop and the demo rules. */
export function BriefingRoom() {
  return (
    <div className="br">
      <PageHeader crumbs={['Command', 'Intel']} title="Briefing room">
        <p className="page-lead">The persona and the bets behind every mission, plus the loop and the rules the demo follows.</p>
      </PageHeader>

      <HudFrame className="br-target">
        <div className="br-target-tags display">
          <span className="br-tag is-red">Target profile</span>
          <span className="br-tag">Principal user</span>
        </div>
        <strong className="br-role display">{persona.role}</strong>
        <p>{persona.summary}</p>
        <ul className="br-questions">
          {persona.questions.map((q) => (
            <li key={q} className="display">
              {q}
            </li>
          ))}
        </ul>
      </HudFrame>

      <h2 className="br-sub">Where the puck is going · your bets, not facts</h2>
      <ol className="br-cards">
        {bets.map((b) => (
          <li key={b.id} id={`bet-${b.id}`}>
            <span className="br-n display">{String(b.id).padStart(2, '0')}</span>
            <strong className="display">{b.title}</strong>
            <span>{b.body}</span>
          </li>
        ))}
      </ol>

      <h2 className="br-sub">The loop</h2>
      <ol className="br-cards is-loop">
        {buildLoop.map((s, i) => (
          <li key={s.title}>
            <span className="br-n display">{String(i + 1).padStart(2, '0')}</span>
            <strong className="display">{s.title}</strong>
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

      <aside className="callout callout-warn">
        <div className="callout-title">Rules of engagement</div>
        <ul className="br-rules">
          {guardrails.map((g) => (
            <li key={g}>
              <Inline text={g} />
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
