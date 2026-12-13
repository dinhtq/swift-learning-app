import type { Block } from '../content/types'
import type { FlatLesson } from '../content'
import { CodeBlock } from './CodeBlock'
import { Inline } from './Inline'
import { Quiz } from './Quiz'

interface Props {
  lesson: FlatLesson
  dark: boolean
  quiz: Record<string, number>
  setQuiz: (id: string, v: number | undefined) => void
  completed: boolean
  toggleComplete: () => void
  prev?: FlatLesson
  next?: FlatLesson
  go: (id: string) => void
}

export function LessonView({ lesson, dark, quiz, setQuiz, completed, toggleComplete, prev, next, go }: Props) {
  const renderBlock = (b: Block, i: number) => {
    switch (b.kind) {
      case 'text':
        return (
          <p key={i} className="prose">
            <Inline text={b.body} />
          </p>
        )
      case 'list': {
        const Tag = b.ordered ? 'ol' : 'ul'
        return (
          <Tag key={i} className="prose-list">
            {b.items.map((it, j) => (
              <li key={j}>
                <Inline text={it} />
              </li>
            ))}
          </Tag>
        )
      }
      case 'code':
        return (
          <figure key={i} className="figure">
            {b.caption && <figcaption>{b.caption}</figcaption>}
            <CodeBlock code={b.code} lang={b.lang} dark={dark} />
          </figure>
        )
      case 'compare':
        return (
          <figure key={i} className="figure">
            <div className="compare">
              <CodeBlock code={b.swift} lang="swift" dark={dark} />
              <CodeBlock code={b.ts} lang={b.tsLang ?? 'typescript'} label={b.tsLabel} dark={dark} />
            </div>
            {b.note && (
              <figcaption className="compare-note">
                <Inline text={b.note} />
              </figcaption>
            )}
          </figure>
        )
      case 'callout':
        return (
          <aside key={i} className={`callout callout-${b.tone}`}>
            <div className="callout-title">{b.title}</div>
            <div>
              <Inline text={b.body} />
            </div>
          </aside>
        )
      case 'table':
        return (
          <div key={i} className="table-wrap">
            <table>
              <thead>
                <tr>
                  {b.headers.map((h, j) => (
                    <th key={j}>
                      <Inline text={h} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {b.rows.map((r, j) => (
                  <tr key={j}>
                    {r.map((c, k) => (
                      <td key={k}>
                        <Inline text={c} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      case 'quiz':
        return (
          <Quiz
            key={b.id}
            question={b.question}
            options={b.options}
            answer={b.answer}
            explain={b.explain}
            picked={quiz[b.id]}
            onPick={(v) => setQuiz(b.id, v)}
          />
        )
      case 'exercise':
        return (
          <section key={i} className="exercise">
            <div className="block-label">Try it in Xcode</div>
            <h3>{b.title}</h3>
            <ol>
              {b.steps.map((s, j) => (
                <li key={j}>
                  <Inline text={s} />
                </li>
              ))}
            </ol>
            {b.starter && <CodeBlock code={b.starter} lang="swift" label="Starter" dark={dark} />}
          </section>
        )
    }
  }

  return (
    <article className="lesson">
      <header className="lesson-head">
        <div className="eyebrow">
          {lesson.moduleTitle} · {lesson.minutes} min
        </div>
        <h1>{lesson.title}</h1>
        <p className="lead">
          <Inline text={lesson.summary} />
        </p>
      </header>

      {lesson.blocks.map(renderBlock)}

      <footer className="lesson-foot">
        <button className={`complete-btn ${completed ? 'is-done' : ''}`} onClick={toggleComplete}>
          {completed ? '✓ Completed' : 'Mark lesson complete'}
        </button>
        <nav className="pager">
          {prev ? (
            <button className="pager-btn" onClick={() => go(prev.id)}>
              <span>← Previous</span>
              <strong>{prev.title}</strong>
            </button>
          ) : (
            <span />
          )}
          {next && (
            <button
              className="pager-btn next"
              onClick={() => {
                if (!completed) toggleComplete()
                go(next.id)
              }}
            >
              <span>Next →</span>
              <strong>{next.title}</strong>
            </button>
          )}
        </nav>
      </footer>
    </article>
  )
}
