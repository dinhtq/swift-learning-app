import { useEffect, useRef, useState } from 'react'
import { useFocusTrap } from '../../hooks/useFocusTrap'
import type { Mission } from '../../content/build'
import { useKeys } from '../../hooks/useKeys'
import type { Rank } from '../../rank'
import { HudFrame } from '../../shell/HudFrame'
import { play } from '../../sound/sfx'
import { missionLook } from './meta'

export interface Celebration {
  mission: Mission
  before: Rank
  after: Rank
}

/** Full-screen "Mission complete" moment: XP count-up, then rank up if a level was crossed. */
export function CompleteOverlay({ celebration: c, dismiss }: { celebration: Celebration; dismiss: () => void }) {
  const gained = c.after.xp - c.before.xp
  const rankedUp = c.after.level > c.before.level
  const [shown, setShown] = useState(0)

  useEffect(() => {
    play('complete')
    const t0 = performance.now()
    let raf = 0
    const tick = (t: number) => {
      const k = Math.min(1, (t - t0) / 900)
      setShown(Math.round(gained * (1 - (1 - k) ** 3)))
      if (k < 1) raf = requestAnimationFrame(tick)
      else if (rankedUp) play('rankup')
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [gained, rankedUp])

  const root = useRef<HTMLDivElement>(null)
  useFocusTrap(root)
  useKeys({ Escape: dismiss, Enter: dismiss })

  return (
    <div className="mc" ref={root} role="dialog" aria-modal="true" aria-label="Mission complete" onClick={dismiss}>
      <HudFrame className="mc-card">
        <div className="mc-meta display">{missionLook(c.mission).codename} · Extraction confirmed</div>
        <div className="mc-title display">Mission complete</div>
        <div className="mc-mission">{c.mission.title}</div>
        <div className="mc-xp display">+{shown.toLocaleString()} XP</div>
        <div className="mc-rank">
          <span className="display">
            Lvl {c.after.level} · {c.after.title}
          </span>
          <span className="mc-rank-bar">
            <span style={{ width: `${(c.after.into / c.after.span) * 100}%` }} />
          </span>
        </div>
        {rankedUp && <div className="mc-rankup display">Rank up · Level {c.after.level}</div>}
        <button type="button" className="btn-primary" onClick={dismiss} autoFocus>
          Continue
        </button>
      </HudFrame>
    </div>
  )
}
