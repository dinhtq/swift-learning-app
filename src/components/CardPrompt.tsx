import { Highlight, themes } from 'prism-react-renderer'
import { Inline } from './Inline'
import { splitPrompt } from './splitPrompt'

/** The question on a card's front: a leading code statement becomes its own block. */
export function CardPrompt({ front }: { front: string }) {
  const split = splitPrompt(front)
  if (!split) {
    return (
      <p className="reel-prompt">
        <Inline text={front} />
      </p>
    )
  }
  return (
    <div className="reel-prompt-group">
      <Highlight code={split.code} language="swift" theme={themes.nightOwl}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="reel-snippet" aria-label="Code">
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
      <p className="reel-prompt reel-prompt-sub">
        <Inline text={split.text} />
      </p>
    </div>
  )
}
