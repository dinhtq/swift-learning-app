import { bets, type Mission, type MissionProgress } from '../../content/build'
import { Inline } from '../../components/Inline'
import { HudFrame } from '../../shell/HudFrame'
import { missionLook } from './meta'
import { deployLabel, lookLabel, type Look } from './status'

const betById = new Map(bets.map((b) => [b.id, b]))

/** Right-hand panel for the focused mission; a bottom sheet on phones. */
export function MissionDetail({
  mission,
  number,
  phaseLabel,
  progress,
  look,
  onDeploy,
}: {
  mission: Mission
  number: number
  phaseLabel: string
  progress: MissionProgress
  look: Look
  onDeploy: () => void
}) {
  const { codename } = missionLook(mission)
  return (
    <aside className="ms-detail" aria-live="polite">
      <HudFrame>
        <div className="ms-detail-inner">
          <span className={`ms-status is-${look} display`}>
            {look === 'complete' ? '✓ ' : look === 'active' ? '● ' : ''}
            {lookLabel[look]}
          </span>
          <div className="ms-detail-meta display">
            Mission {String(number).padStart(2, '0')} · {phaseLabel} · {codename}
          </div>
          <h2 className="ms-detail-title">{mission.title}</h2>
          <span className="ms-detail-chip display">
            <strong>
              {progress.checked}/{progress.total}
            </strong>{' '}
            Objectives
            <span className="ms-detail-chip-bar">
              <span style={{ width: `${(progress.checked / progress.total) * 100}%` }} />
            </span>
          </span>
          <p className="ms-detail-goal">
            <Inline text={mission.goal} />
          </p>
          {mission.bets.length > 0 && (
            <ul className="ms-detail-bets">
              {mission.bets.map((id) => (
                <li key={id}>
                  <span className="display">Bet {id}</span> {betById.get(id)?.title}
                </li>
              ))}
            </ul>
          )}
          {look === 'classified' && (
            <p className="ms-detail-note">Not reached yet. Nothing is locked, so you can still open it.</p>
          )}
          <button type="button" className="btn-primary ms-deploy" onClick={onDeploy}>
            {deployLabel[look]} <kbd>↵</kbd>
          </button>
        </div>
      </HudFrame>
    </aside>
  )
}
