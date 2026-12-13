import type { Block } from '../content/types'
import { CodeBlock, type CodeTab } from './CodeBlock'
import { Inline } from './Inline'
import { setCompareLang, useCompareLang } from './compareLang'

type CompareBlock = Extract<Block, { kind: 'compare' }>

export function CompareFigure({ block: b, dark }: { block: CompareBlock; dark: boolean }) {
  const lang = useCompareLang()
  const showGo = lang === 'go' && !!b.go
  const tsLang = b.tsLang ?? 'typescript'
  const tsLabel = b.tsLabel ?? (tsLang === 'tsx' ? 'React (TSX)' : 'TypeScript')

  const tabs: CodeTab[] | undefined = b.go
    ? [
        { label: tsLabel, active: !showGo, onSelect: () => setCompareLang('ts') },
        { label: 'Go', active: showGo, onSelect: () => setCompareLang('go') },
      ]
    : undefined

  const goNote = showGo ? b.goNote : undefined

  return (
    <figure className="figure">
      <div className="compare">
        <CodeBlock code={b.swift} lang="swift" dark={dark} />
        {showGo ? (
          <CodeBlock code={b.go!} lang="go" tabs={tabs} dark={dark} />
        ) : (
          <CodeBlock code={b.ts} lang={tsLang} label={b.tsLabel} tabs={tabs} dark={dark} />
        )}
      </div>
      {(b.note || goNote) && (
        <figcaption className="compare-note">
          {b.note && (
            <p>
              <Inline text={b.note} />
            </p>
          )}
          {goNote && (
            <p>
              <strong>Go:</strong> <Inline text={goNote} />
            </p>
          )}
        </figcaption>
      )}
    </figure>
  )
}
