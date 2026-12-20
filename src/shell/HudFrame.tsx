import type { ReactNode } from 'react'

/** Corner brackets around a block, like a targeting reticle. Purely decorative. */
export function HudFrame({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`hud-frame ${className}`}>
      <span className="hud-corner tl" aria-hidden />
      <span className="hud-corner tr" aria-hidden />
      <span className="hud-corner bl" aria-hidden />
      <span className="hud-corner br" aria-hidden />
      {children}
    </div>
  )
}
