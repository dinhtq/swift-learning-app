import { useState } from 'react'
import { allLessons, modules } from '../../content'
import { buildLoop, missions, type Mission, type MissionProgress } from '../../content/build'
import { cards } from '../../content/cards'
import { useKeys } from '../../hooks/useKeys'
import { href, type Section } from '../../router'
import { HudFrame } from '../../shell/HudFrame'
import { Icon } from '../../shell/icons'
import { PageHeader } from '../../shell/PageHeader'
import { RankBadge } from '../../shell/RankBadge'
import type { RailItem } from '../../shell/sections'
import { play } from '../../sound/sfx'
import type { Stats } from '../../stats'
import { missionLook, missionRows, orderedMissions } from '../missions/meta'

const rows = missionRows()
const first = orderedMissions()[0]
const numberOf = new Map(orderedMissions().map((m, i) => [m.id, String(i + 1).padStart(2, '0')]))

/** One line per rail section, for "How it works". Counts come from the content, never typed in. */
const pitch: Partial<Record<Section, { body: string; count: string }>> = {
  missions: {
    body: 'Each mission is one real screen. Sketch it, build it ugly, then polish one detail until it feels native.',
    count: `${missions.length} missions`,
  },
  manual: {
    body: 'Short lessons on Swift, concurrency, SwiftUI and the platform, with TypeScript and React side by side.',
    count: `${allLessons.length} lessons · ${modules.length} modules`,
  },
  drills: {
    body: 'Flash cards that keep the syntax and the mental models fresh. Two minutes between meetings.',
    count: `${cards.length} cards`,
  },
  'briefing-room': {
    body: 'Who the app is for, the bets behind every screen, and the rules the demo follows.',
    count: 'The why',
  },
}

const shareUrl = () => window.location.href.split('#')[0]

/**
 * The front door: what this is, where it ends up, how it works and how far
 * you've got. New visitors land here; everyone can reach it from the rail.
 */
export function Hub({
  stats,
  started,
  resume,
  progressOf,
  rail,
  navigate,
}: {
  stats: Stats
  /** Has this visitor done anything yet? Changes the main button and the progress copy. */
  started: boolean
  resume?: Mission
  progressOf: (m: Mission) => MissionProgress
  rail: RailItem[]
  navigate: (to: string) => void
}) {
  const target = started && resume ? resume : first
  const ctaLabel = started && resume ? `Resume: ${missionLook(resume).codename}` : `Start mission ${numberOf.get(first.id)}`
  const [shared, setShared] = useState<'idle' | 'copied' | 'failed'>('idle')

  const deploy = (id: string) => {
    play('select')
    navigate(href.mission(id))
  }

  useKeys({
    Enter: (e) => {
      const tag = (e.target as HTMLElement).tagName
      if (tag === 'BUTTON' || tag === 'A') return
      deploy(target.id)
    },
  })

  const share = async () => {
    const url = shareUrl()
    const data = { title: document.title, text: 'Learn Swift by shipping a real iPhone app, one mission at a time.', url }
    try {
      if (navigator.share && window.matchMedia('(pointer: coarse)').matches) {
        await navigator.share(data)
        return
      }
      await navigator.clipboard.writeText(url)
      setShared('copied')
    } catch (err) {
      if ((err as DOMException)?.name === 'AbortError') return
      setShared('failed')
    }
    window.setTimeout(() => setShared('idle'), 2400)
  }

  return (
    <div className="hub">
      <PageHeader crumbs={['Command', 'Home']} title="Learn Swift by shipping a real app" tag="Beta">
        <p className="page-lead">
          A game-style path from zero to an iPhone app you can hand to someone. {missions.length} missions, each one a
          real SwiftUI screen. Every idea is shown next to the TypeScript and React you already know, so web and UI developers start
          halfway there.
        </p>
        <div className="hub-cta">
          <button type="button" className="btn-primary" onClick={() => deploy(target.id)}>
            {ctaLabel} <kbd>↵</kbd>
          </button>
          <a className="btn-ghost" href={rail.find((r) => r.id === 'manual')?.href} onClick={() => play('select')}>
            Open the Field Manual
          </a>
        </div>
      </PageHeader>

      <HudFrame className="hub-objective">
        <div className="hub-tags display">
          <span className="hub-tag is-solid">Objective</span>
          <span className="hub-tag">
            {rows.length} phases · {missions.length} missions
          </span>
        </div>
        <strong className="hub-goal display">Ship a phone-first intel command app</strong>
        <p>
          You build one app from the first list screen to the pitch: a live feed, detail views, agent approvals, real-time
          updates, on-device AI summaries, Home Screen widgets and Live Activities, then an iPad layout with Pencil. It
          runs on bundled mock data, so there is no backend to set up.
        </p>
        <ol className="hub-phases">
          {rows.map((row) => (
            <li key={row.phase.id}>
              <span className="hub-phase-name display">
                <span className="hub-phase-code">{row.phase.code}</span> {row.phase.name}
              </span>
              <ul>
                {row.missions.map((m) => {
                  const look = missionLook(m)
                  const status = progressOf(m).status
                  return (
                    <li key={m.id}>
                      <a
                        className={`hub-chip is-${status}`}
                        href={href.mission(m.id)}
                        title={m.title}
                        onClick={() => play('select')}
                      >
                        <Icon name={status === 'done' ? 'check' : look.icon} size={18} />
                        <span className="display">{look.codename}</span>
                      </a>
                    </li>
                  )
                })}
              </ul>
            </li>
          ))}
        </ol>
      </HudFrame>

      <h2 className="hub-sub">How it works</h2>
      <ul className="hub-cards">
        {rail.map((item) => {
          const p = pitch[item.id]
          if (!p) return null
          return (
            <li key={item.id}>
              <a href={item.href} onClick={() => play('select')}>
                <span className="hub-card-head">
                  <Icon name={item.icon} />
                  <strong className="display">{item.label}</strong>
                </span>
                <span>{p.body}</span>
                <span className="hub-count display">{p.count}</span>
              </a>
            </li>
          )
        })}
      </ul>

      <h2 className="hub-sub">The loop, every mission</h2>
      <ol className="hub-loop">
        {buildLoop.map((s, i) => (
          <li key={s.title}>
            <span className="hub-n display">{String(i + 1).padStart(2, '0')}</span>
            <strong className="display">{s.title}</strong>
            <span>{s.body}</span>
          </li>
        ))}
      </ol>

      <h2 className="hub-sub">Your progress</h2>
      <div className="hub-progress">
        <RankBadge rank={stats.rank} />
        <div className="hub-rank">
          <strong className="display">{stats.rank.title}</strong>
          <span>
            {started ? `${stats.rank.xp.toLocaleString()} XP` : 'Nothing deployed yet. Your first mission is waiting.'}
          </span>
        </div>
        <dl className="hub-stats display">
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
          <div>
            <dt>Lessons</dt>
            <dd>
              {stats.lessonsDone}
              <small>/{stats.lessonsTotal}</small>
            </dd>
          </div>
          <div>
            <dt>Cards known</dt>
            <dd>
              {stats.cardsKnown}
              <small>/{stats.cardsTotal}</small>
            </dd>
          </div>
        </dl>
      </div>

      <div className="hub-share">
        <p>Know someone who wants to learn Swift? Everyone starts at Recruit with their own progress.</p>
        <button type="button" className="btn-ghost" onClick={share}>
          {shared === 'copied' ? 'Link copied' : shared === 'failed' ? 'Copy failed' : 'Send this to a friend'}
        </button>
      </div>
    </div>
  )
}
