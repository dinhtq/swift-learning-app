import type { ReactNode } from 'react'

/** Dim breadcrumb, huge condensed title, optional tag and right-hand slot. */
export function PageHeader({
  crumbs,
  title,
  tag,
  aside,
  children,
}: {
  crumbs: string[]
  title: ReactNode
  tag?: string
  aside?: ReactNode
  children?: ReactNode
}) {
  return (
    <header className="page-head">
      <div>
        <div className="page-crumbs display">
          {crumbs.map((c) => (
            <span key={c}>{c} /</span>
          ))}
        </div>
        <h1 className="page-title">
          {title}
          {tag && <span className="page-tag">{tag}</span>}
        </h1>
        {children}
      </div>
      {aside && <div className="page-aside">{aside}</div>}
    </header>
  )
}
