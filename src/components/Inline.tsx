import type { ReactNode } from 'react'

/** Tiny inline markdown: **bold**, `code`, [link](url). */
export function Inline({ text }: { text: string }) {
  const out: ReactNode[] = []
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g
  let last = 0
  let m: RegExpExecArray | null
  let k = 0
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index))
    const tok = m[0]
    if (tok.startsWith('**')) out.push(
        <strong key={k++}>
          <Inline text={tok.slice(2, -2)} />
        </strong>,
      )
    else if (tok.startsWith('`')) out.push(
        <code key={k++} className={`inline-code${tok.length <= 18 ? ' is-short' : ''}`}>
          {tok.slice(1, -1)}
        </code>,
      )
    else {
      const [, label, href] = tok.match(/\[([^\]]+)\]\(([^)]+)\)/)!
      out.push(
        <a key={k++} href={href} target="_blank" rel="noreferrer">
          {label}
        </a>,
      )
    }
    last = m.index + tok.length
  }
  if (last < text.length) out.push(text.slice(last))
  return <>{out}</>
}
