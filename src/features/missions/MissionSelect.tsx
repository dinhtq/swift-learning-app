import { useEffect, useState } from 'react'
import type { Mission, MissionProgress } from '../../content/build'
import { gridStep, useKeys } from '../../hooks/useKeys'
import { PageHeader } from '../../shell/PageHeader'
import { play } from '../../sound/sfx'
import type { Stats } from '../../stats'
import { MissionDetail } from './MissionDetail'
import { MissionTile } from './MissionTile'
import { missionRows, orderedMissions } from './meta'
import { lookOf } from './status'

const rows = missionRows()
const order = orderedMissions()
const grid = rows.map((r) => r.missions.map((m) => m.id))
const numberOf = new Map(order.map((m, i) => [m.id, i + 1]))
const phaseOf = new Map(rows.flatMap((r) => r.missions.map((m) => [m.id, `Phase ${r.phase.code}`] as const)))

export function MissionSelect({
  progressOf,
  resume,
  stats,
  onDeploy,
}: {
  progressOf: (m: Mission) => MissionProgress
  resume?: Mission
  stats: Stats
  onDeploy: (id: string) => void
}) {
  const [focusId, setFocusId] = useState(resume?.id ?? order[0].id)
  const focused = order.find((m) => m.id === focusId) ?? order[0]

  const focus = (id: string) => {
    if (id === focusId) return
    play('move')
    setFocusId(id)
  }
  const deploy = (id: string) => {
    play('select')
    onDeploy(id)
  }

  // Keyboard mode: keep real focus on the highlighted tile, so Enter and Tab start from it.
  useEffect(() => {
    if (document.documentElement.dataset.input !== 'keyboard') return
    const tile = document.querySelector<HTMLElement>(`[data-mission="${focusId}"]`)
    if (tile && tile !== document.activeElement && !document.querySelector('.rail.is-open')) tile.focus()
  }, [focusId])

  useKeys({
    ArrowUp: (e) => (e.preventDefault(), focus(gridStep(grid, focusId, e.key))),
    ArrowDown: (e) => (e.preventDefault(), focus(gridStep(grid, focusId, e.key))),
    ArrowLeft: (e) => focus(gridStep(grid, focusId, e.key)),
    ArrowRight: (e) => focus(gridStep(grid, focusId, e.key)),
    Enter: (e) => {
      if ((e.target as HTMLElement).tagName === 'BUTTON') return
      deploy(focusId)
    },
  })

  return (
    <div className="ms">
      <PageHeader
        crumbs={['Command', 'Build track']}
        title="Select mission"
        tag="Beta"
        aside={
          <dl className="ms-stats display">
            <div>
              <dt>Missions</dt>
              <dd>
                {stats.missionsDone}
                <small>/{stats.missionsTotal}</small>
              </dd>
            </div>
            <div>
              <dt>Objectives</dt>
              <dd>
                {stats.objectivesDone}
                <small>/{stats.objectivesTotal}</small>
              </dd>
            </div>
          </dl>
        }
      >
        <p className="page-lead">
          Ship a phone-first counter-adversary command app, one screen per mission. Open the Field Manual only when
          you get stuck.
        </p>
      </PageHeader>

      <div className="ms-layout">
        <div className="ms-rows">
          {rows.map((r) => (
            <section key={r.phase.id} className="ms-row" aria-label={`Phase ${r.phase.code}: ${r.phase.name}`}>
              <div className={`ms-row-head ${r.missions.includes(focused) ? 'is-current' : ''}`}>
                <span className="ms-row-code display">{r.phase.code}</span>
                <span className="ms-row-name display">{r.phase.name}</span>
              </div>
              <div className="ms-row-tiles">
                {r.missions.map((m) => {
                  const p = progressOf(m)
                  return (
                    <MissionTile
                      key={m.id}
                      mission={m}
                      number={numberOf.get(m.id)!}
                      progress={p}
                      look={lookOf(m, p, resume, order)}
                      focused={m === focused}
                      here={m === resume}
                      onFocus={() => focus(m.id)}
                      onDeploy={() => deploy(m.id)}
                    />
                  )
                })}
              </div>
            </section>
          ))}
        </div>
        <MissionDetail
          key={focused.id}
          mission={focused}
          number={numberOf.get(focused.id)!}
          phaseLabel={phaseOf.get(focused.id) ?? ''}
          progress={progressOf(focused)}
          look={lookOf(focused, progressOf(focused), resume, order)}
          onDeploy={() => deploy(focused.id)}
        />
      </div>
    </div>
  )
}
