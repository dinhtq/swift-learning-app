import type { Mission, MissionProgress } from '../../content/build'
import { Icon } from '../../shell/icons'
import { missionLook } from './meta'
import type { Look } from './status'

export function MissionTile({
  mission,
  number,
  progress,
  look,
  focused,
  here,
  onFocus,
  onDeploy,
}: {
  mission: Mission
  number: number
  progress: MissionProgress
  look: Look
  focused: boolean
  here: boolean
  onFocus: () => void
  onDeploy: () => void
}) {
  const { codename, icon } = missionLook(mission)
  return (
    <button
      type="button"
      className={`ms-tile is-${look} ${focused ? 'is-focused' : ''}`}
      aria-pressed={focused}
      data-mission={mission.id}
      aria-label={`Mission ${number}: ${mission.title}. ${look}. ${progress.checked} of ${progress.total} objectives.`}
      onMouseEnter={onFocus}
      onFocus={onFocus}
      onClick={() => (focused ? onDeploy() : onFocus())}
      onDoubleClick={onDeploy}
    >
      <span className="ms-tile-art">
        <span className="ms-tile-num display">{String(number).padStart(2, '0')}</span>
        {look === 'complete' && (
          <span className="ms-tile-flag is-check">
            <Icon name="check" size={12} strokeWidth={3} />
          </span>
        )}
        {look === 'classified' && (
          <span className="ms-tile-flag is-lock">
            <Icon name="lock" size={12} />
          </span>
        )}
        {here && <span className="ms-tile-here display">You’re here</span>}
        <Icon name={icon} size={34} className="ms-tile-icon" />
        <span className="ms-tile-bar">
          <span style={{ width: `${(progress.checked / progress.total) * 100}%` }} />
        </span>
      </span>
      <span className="ms-tile-name display">{codename}</span>
    </button>
  )
}
