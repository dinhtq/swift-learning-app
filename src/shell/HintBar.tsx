export interface Hint {
  key: string
  label: string
}

/** Bottom key-hint strip, hidden on touch screens. */
export function HintBar({ hints }: { hints: Hint[] }) {
  if (!hints.length) return null
  return (
    <footer className="hint-bar" aria-hidden>
      {hints.map((h) => (
        <span key={h.label} className="hint">
          <kbd>{h.key}</kbd>
          {h.label}
        </span>
      ))}
    </footer>
  )
}
