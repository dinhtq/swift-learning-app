export type CodeLang = 'swift' | 'tsx' | 'typescript' | 'bash'

export type Block =
  | { kind: 'text'; body: string }
  | { kind: 'list'; items: string[]; ordered?: boolean }
  | { kind: 'code'; lang: CodeLang; code: string; caption?: string }
  | {
      kind: 'compare'
      swift: string
      ts: string
      tsLang?: CodeLang
      tsLabel?: string
      note?: string
    }
  | { kind: 'callout'; tone: 'tip' | 'warn' | 'info'; title: string; body: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | {
      kind: 'quiz'
      id: string
      question: string
      options: string[]
      answer: number
      explain: string
    }
  | { kind: 'exercise'; title: string; steps: string[]; starter?: string }

export interface Lesson {
  id: string
  title: string
  summary: string
  minutes: number
  blocks: Block[]
}

export interface Module {
  id: string
  title: string
  blurb: string
  lessons: Lesson[]
}
