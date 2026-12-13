import { useState } from 'react'
import { Highlight, themes } from 'prism-react-renderer'
import type { CodeLang } from '../content/types'

const LABELS: Record<CodeLang, string> = {
  swift: 'Swift',
  tsx: 'React (TSX)',
  typescript: 'TypeScript',
  bash: 'Shell',
}

export function CodeBlock({
  code,
  lang,
  label,
  dark,
}: {
  code: string
  lang: CodeLang
  label?: string
  dark: boolean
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
    <div className={`code ${lang === 'swift' ? 'code-swift' : 'code-ts'}`}>
      <div className="code-head">
        <span className="code-lang">{label ?? LABELS[lang]}</span>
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
