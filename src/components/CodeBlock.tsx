import { useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import type { CodeLang } from '../content/types'

const LABELS: Record<CodeLang, string> = {
  swift: 'Swift',
  tsx: 'React (TSX)',
  typescript: 'TypeScript',
  go: 'Go',
  bash: 'Shell',
}

export interface CodeTab {
  label: string
  active: boolean
  onSelect: () => void
}

const LANG_CLASS: Partial<Record<CodeLang, string>> = { swift: 'code-swift', go: 'code-go' }

export function CodeBlock({
  code,
  lang,
  label,
  dark,
  tabs,
}: {
  code: string
  lang: CodeLang
  label?: string
  dark: boolean
  /** Replaces the language label with switchable tabs. */
  tabs?: CodeTab[]
}) {
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 1200)
    } catch {
      /* clipboard unavailable */
    }
  }
  return (
    <div className={`code ${LANG_CLASS[lang] ?? 'code-ts'}`}>
      <div className="code-head">
        {tabs ? (
          <div className="code-tabs" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.label}
                role="tab"
                aria-selected={t.active}
                className={`code-tab ${t.active ? 'is-active' : ''}`}
                onClick={t.onSelect}
              >
                {t.label}
              </button>
            ))}
          </div>
        ) : (
          <span className="code-lang">{label ?? LABELS[lang]}</span>
        )}
        <button className="code-copy" onClick={copy}>
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <Highlight
        code={code.trim()}
        language={lang === 'bash' ? 'bash' : lang}
        theme={dark ? themes.nightOwl : themes.github}
      >
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {line.map((token, j) => (
                  <span key={j} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </div>
  )
}
