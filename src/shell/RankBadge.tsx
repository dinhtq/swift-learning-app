import type { Rank } from '../rank'

/** Chevron emblem with the level and a ring showing progress to the next one. */
export function RankBadge({ rank, compact = false }: { rank: Rank; compact?: boolean }) {
  const pct = rank.into / rank.span
  const r = 26
  const c = 2 * Math.PI * r
  return (
    <div
      className={`rank-badge ${compact ? 'is-compact' : ''}`}
      title={`${rank.title} · Level ${rank.level} · ${rank.into.toLocaleString()} / ${rank.span.toLocaleString()} XP`}
    >
      <svg viewBox="0 0 60 60" className="rank-ring" aria-hidden>
        <circle cx="30" cy="30" r={r} className="rank-ring-track" />
        <circle
          cx="30"
          cy="30"
          r={r}
          className="rank-ring-fill"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - pct)}
          transform="rotate(-90 30 30)"
        />
        <path d="M20 26 30 20 40 26M20 33 30 27 40 33M22 40 30 35 38 40" className="rank-chevrons" />
      </svg>
      <span className="rank-lvl">
        <small>LVL</small>
        {rank.level}
      </span>
    </div>
  )
}
