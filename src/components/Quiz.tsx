import { Inline } from './Inline'

export function Quiz({
  question,
  options,
  answer,
  explain,
  picked,
  onPick,
}: {
  question: string
  options: string[]
  answer: number
  explain: string
  picked: number | undefined
  onPick: (i: number | undefined) => void
}) {
  const done = picked !== undefined
  const correct = picked === answer
  return (
    <section className="quiz">
      <div className="block-label">Quick check</div>
      <p className="quiz-q">
        <Inline text={question} />
      </p>
      <div className="quiz-options">
        {options.map((o, i) => {
          let cls = 'quiz-opt'
          if (done && i === answer) cls += ' is-right'
          else if (done && i === picked) cls += ' is-wrong'
          return (
            <button key={i} className={cls} disabled={done} onClick={() => onPick(i)}>
              <Inline text={o} />
            </button>
          )
        })}
      </div>
      {done && (
        <div className={`quiz-result ${correct ? 'ok' : 'nope'}`}>
          <strong>{correct ? 'Nice.' : 'Not quite.'}</strong> <Inline text={explain} />
          <button className="link-btn" onClick={() => onPick(undefined)}>
            Try again
          </button>
        </div>
      )}
    </section>
  )
}
