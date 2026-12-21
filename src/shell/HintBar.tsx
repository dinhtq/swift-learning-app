export interface Hint {
  key: string
  label: string
}

const row = (hints: Hint[]) =>
  hints.map((h) => (
    <span key={h.label} className="hint">
      <kbd>{h.key}</kbd>
      {h.label}
    </span>
  ))

/** Bottom key-hint strip, hidden on touch screens. App-wide keys on the left, this screen's on the right. */
export function HintBar({ hints, global = [] }: { hints: Hint[]; global?: Hint[] }) {
  if (!hints.length && !global.length) return null
  return (
    <footer className="hint-bar" aria-hidden>
      <div className="hint-group is-global">{row(global)}</div>
      <div className="hint-group">{row(hints)}</div>
    </footer>
  )
}
