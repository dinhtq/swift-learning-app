import type { Rank } from '../rank'
import type { Section } from '../router'
import { play } from '../sound/sfx'
import { Icon } from './icons'
import { RankBadge } from './RankBadge'
import type { RailItem } from './sections'

/** Left rail on wide screens, bottom tab bar on phones. */
export function IconRail({ items, active, rank }: { items: RailItem[]; active: Section; rank: Rank }) {
  return (
    <nav className="rail" aria-label="Sections">
      <RankBadge rank={rank} />
      <ul className="rail-items">
        {items.map((it) => (
          <li key={it.id}>
            <a
              href={it.href}
              className={`rail-item ${it.id === active ? 'is-active' : ''}`}
              aria-current={it.id === active ? 'page' : undefined}
              onClick={() => play('select')}
            >
              <Icon name={it.icon} />
              <span className="rail-label">{it.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  )
}
