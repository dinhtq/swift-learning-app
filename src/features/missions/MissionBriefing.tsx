import type { ReactNode } from 'react'
import { allLessons } from '../../content'
import { bets, missionKeys, type Mission, type MissionProgress } from '../../content/build'
import { Inline } from '../../components/Inline'
import { href } from '../../router'
import { HudFrame } from '../../shell/HudFrame'
import { Icon } from '../../shell/icons'
import { PageHeader } from '../../shell/PageHeader'
import { play } from '../../sound/sfx'
import { missionLook, missionRows, orderedMissions } from './meta'
import { lookLabel, lookOf } from './status'

const lessonTitle = new Map(allLessons.map((l) => [l.id, l.title]))
const betById = new Map(bets.map((b) => [b.id, b]))
const rows = missionRows()
const order = orderedMissions()

export function MissionBriefing({
  mission: m,
  checks,
  progressOf,
  resume,
  toggleCheck,
  complete,
  reopen,
  openLesson,
}: {
  mission: Mission
  checks: Set<string>
  progressOf: (m: Mission) => MissionProgress
  resume?: Mission
  toggleCheck: (key: string) => void
  complete: () => void
  reopen: () => void
  openLesson: (id: string) => void
}) {
  const i = order.indexOf(m)
  const prev = order[i - 1]
  const next = order[i + 1]
  const p = progressOf(m)
  const look = lookOf(m, p, resume, order)
  const isDone = p.status === 'done'
  const allChecked = missionKeys(m).every((k) => checks.has(k))
  const row = rows.find((r) => r.missions.includes(m))
  const { codename, icon } = missionLook(m)

  const objective = (key: string, text: string, n: number) => {
    const on = isDone || checks.has(key)
    return (
      <li key={key} className={`mb-obj ${on ? 'is-done' : ''}`}>
        <label>
          <input
            type="checkbox"
            checked={on}
            disabled={isDone}
            onChange={() => {
              play(on ? 'uncheck' : 'check')
              toggleCheck(key)
            }}
          />
          <span className="mb-obj-box" aria-hidden>
            {on && <Icon name="check" size={14} strokeWidth={3} />}
          </span>
          <span className="mb-obj-n display">{String(n).padStart(2, '0')}</span>
          <span className="mb-obj-text">
            <Inline text={text} />
          </span>
        </label>
      </li>
    )
  }

  const group = (code: string, name: string, children: ReactNode) => (
    <section className="mb-group">
      <div className="mb-group-head display">
        <span>{code}</span> {name}
      </div>
      <ol className="mb-objs">{children}</ol>
    </section>
  )

  return (
    <div className="mb">
      <nav className="mb-stepper" aria-label="Missions">
        {order.map((x, xi) => {
          const s = lookOf(x, progressOf(x), resume, order)
          return (
            <a
              key={x.id}
              href={href.mission(x.id)}
              className={`mb-step is-${s} ${x === m ? 'is-current' : ''}`}
              aria-current={x === m ? 'page' : undefined}
              title={`${xi + 1}. ${x.title} · ${lookLabel[s]}`}
              onClick={() => play('move')}
            >
              {s === 'complete' ? '✓' : xi + 1}
            </a>
          )
        })}
      </nav>

      <PageHeader
        crumbs={['Command', 'Missions', row ? `Phase ${row.phase.code} · ${row.phase.name}` : 'Mission']}
        title={m.title}
        tag={lookLabel[look]}
        aside={
          <div className="mb-emblem">
            <Icon name={icon} size={40} />
            <span className="display">{codename}</span>
          </div>
        }
      >
        <p className="page-lead">
          <Inline text={m.goal} />
        </p>
        {m.bets.length > 0 && (
          <div className="mb-bets">
            {m.bets.map((id) => (
              <a key={id} className="mb-bet display" href={href.briefingRoom()} title={betById.get(id)?.body}>
                Bet {id} · {betById.get(id)?.title}
              </a>
            ))}
          </div>
        )}
      </PageHeader>

      <div className="mb-progress display">
        <span>
          Objectives{' '}
          <strong>
            {p.checked}/{p.total}
          </strong>
        </span>
        <span className="mb-progress-bar">
          <span style={{ width: `${(p.checked / p.total) * 100}%` }} />
        </span>
      </div>

      <div className="mb-layout">
        <div className="mb-main">
          {group('A', 'Recon · sketch it first', objective(`${m.id}:sketch`, m.sketch, 1))}
          {group('B', 'Execute · build it ugly', m.build.map((s, si) => objective(`${m.id}:${si}`, s, si + 2)))}
          {group('C', 'Refine · polish one thing', objective(`${m.id}:polish`, m.polish, m.build.length + 2))}
          {m.beyond && (
            <aside className="callout callout-info">
              <div className="callout-title">Beyond the manual</div>
              <div>
                <Inline text={m.beyond} />
              </div>
            </aside>
          )}
        </div>

        <aside className="mb-side">
          <HudFrame className="mb-extract">
            <div className="mb-side-label display">Extraction</div>
            <p>
              <Inline text={m.doneWhen} />
            </p>
            {isDone ? (
              <div className="mb-done">
                <span className="display">✓ Mission complete</span>
                <button type="button" className="link-btn" onClick={reopen}>
                  Reopen
                </button>
              </div>
            ) : (
              <>
                <button type="button" className={`btn-primary mb-complete ${allChecked ? 'is-ready' : ''}`} onClick={complete}>
                  Mark mission complete
                </button>
                <small className="mb-side-note">
                  {allChecked ? 'Every objective is checked.' : 'You can finish even if you skipped one.'}
                </small>
              </>
            )}
          </HudFrame>

          <div className="mb-side-label display">Intel · open only if stuck</div>
          <ul className="mb-intel">
            {m.concepts.map((c) => (
              <li key={c.lesson}>
                <button type="button" onClick={() => (play('select'), openLesson(c.lesson))}>
                  <Icon name="manual" size={18} />
                  <span>
                    <strong>{lessonTitle.get(c.lesson) ?? c.lesson}</strong>
                    <small>
                      <Inline text={c.why} />
                    </small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <nav className="mb-pager">
        <a href={prev ? href.mission(prev.id) : href.missions()} onClick={() => play('back')}>
          <small className="display">{prev ? '‹ Previous' : '‹ Back'}</small>
          {prev ? prev.title : 'All missions'}
        </a>
        <a
          href={next ? href.mission(next.id) : href.missions()}
          className={isDone ? 'is-primary' : ''}
          onClick={() => play('select')}
        >
          <small className="display">{next ? 'Next ›' : 'Done ›'}</small>
          {next ? next.title : 'All missions'}
        </a>
      </nav>
    </div>
  )
}
