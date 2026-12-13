import type { Module } from './types'

export const swiftModule: Module = {
  id: 'swift',
  title: 'Swift, the language',
  blurb: 'Statically typed, compiled, safe by default. Feels like TypeScript with a much stricter compiler.',
  lessons: [
    {
      id: 'start-here',
      title: 'Start here',
      summary: 'How this guide works and how to practice alongside it.',
      minutes: 3,
      blocks: [
        {
          kind: 'text',
          body: 'Each lesson pairs **Swift** with the **TypeScript/React** you already know, then ends with a quick check and an exercise to run in Xcode. Progress is saved in your browser.',
        },
        {
          kind: 'list',
          items: [
            '**Read** the lesson — Swift on the left, TS on the right.',
            '**Answer** the quick check. Wrong answers are fine; the explanation is the point.',
            '**Do** the exercise in an Xcode Playground (File → New → Playground) or a SwiftUI project.',
            '**Mark complete** at the bottom and move on. Use ← / → keys to navigate.',
          ],
          ordered: true,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Fastest practice loop',
          body: 'For language lessons, use an Xcode **Playground** — it runs code as you type. For SwiftUI lessons, use a new iOS App project and the **#Preview** canvas (⌥⌘↩ toggles it).',
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Mental model in one sentence',
          body: 'Anything TypeScript lets you get away with — `any`, `!`, unhandled nulls, shared mutation — Swift makes you handle explicitly.',
        },
      ],
    },
    {
      id: 'basics',
      title: 'Constants, variables & types',
      summary: '`let` vs `var`, type inference, and the core collection types.',
      minutes: 6,
      blocks: [
        {
          kind: 'compare',
          swift: `let name = "Json"        // constant — default choice
var count = 0            // mutable
count += 1

let ids: [Int] = []      // explicit type
let scores: [String: Int] = ["a": 1]
let unique: Set<String> = ["x", "y"]

// String interpolation
print("Hello, \\(name)! Count: \\(count)")`,
          ts: `const name = "Json"
let count = 0
count += 1

const ids: number[] = []
const scores: Record<string, number> = { a: 1 }
const unique = new Set<string>(["x", "y"])

console.log(\`Hello, \${name}! Count: \${count}\`)`,
          tsLang: 'typescript',
          note: 'Swift `let` ≈ TS `const`; Swift `var` ≈ TS `let`. Note the naming flip.',
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'The let/var naming trap',
          body: 'In Swift, `let` means **constant**. Coming from JS, your fingers will type `let` for mutable things — the compiler will tell you, and Xcode warns when a `var` is never mutated.',
        },
        {
          kind: 'text',
          body: 'Swift numbers are distinct types: `Int`, `Double`, `Float`, `CGFloat`. There is **no implicit conversion** — `Double(myInt)` is required to mix them.',
        },
        {
          kind: 'code',
          lang: 'swift',
          code: `let apples = 3
let price = 0.5
// let total = apples * price      // ❌ compile error
let total = Double(apples) * price  // ✅ 1.5`,
        },
        {
          kind: 'text',
          body: 'Two collection types you\'ll use constantly: **arrays** (ordered lists) and **dictionaries** (key → value lookups). Both infer their type from what\'s inside the `[ ]`.',
        },
        {
          kind: 'compare',
          swift: `// Array literal — square brackets, comma-separated
var fruits = ["apple", "banana", "pear"]
fruits.append("kiwi")
fruits[0]              // "apple"
fruits.count            // 4

// Dictionary literal — [key: value, ...]
var prices = ["apple": 1, "banana": 2]
prices["apple"]          // Optional(1) — lookups are ALWAYS optional,
                          // since the key might not exist
prices["kiwi"] = 3        // add a new entry
prices["banana"] = nil    // remove an entry`,
          ts: `// Array literal
const fruits = ["apple", "banana", "pear"]
fruits.push("kiwi")
fruits[0]               // "apple"
fruits.length            // 4

// Object / Map literal
const prices: Record<string, number> =
  { apple: 1, banana: 2 }
prices["apple"]           // 1 — TS doesn't force
                           // you to treat this as optional
prices["kiwi"] = 3
delete prices["banana"]`,
          tsLang: 'typescript',
          note: 'Dictionary lookups return an **optional** (`Int?`, not `Int`) — Swift can\'t guarantee the key exists, so it hands you back something you have to unwrap, same idea as the Optionals lesson.',
        },
        {
          kind: 'quiz',
          id: 'basics-1',
          question: 'Which Swift declaration is equivalent to TypeScript `const x = 5`?',
          options: ['var x = 5', 'let x = 5', 'const x = 5', 'static x = 5'],
          answer: 1,
          explain: 'Swift `let` is an immutable binding — the same idea as TS `const`. Swift has no `const` keyword.',
        },
        {
          kind: 'exercise',
          title: 'Playground warm-up',
          steps: [
            'Create a Playground and declare `let` constants for your name and a `var` counter.',
            'Make an array of 3 project names and a dictionary mapping each to a priority `Int`.',
            'Print a summary line with string interpolation.',
            'Try multiplying an `Int` by a `Double` and read the compiler error.',
          ],
        },
      ],
    },
    {
      id: 'optionals',
      title: 'Optionals',
      summary: 'The big idea: nothing is silently null.',
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: 'A type that may be missing is written `String?` (short for `Optional<String>`). A plain `String` can **never** be nil. You must unwrap an optional before you use its value.',
        },
        {
          kind: 'compare',
          swift: `var nickname: String? = nil

// 1. if let — run block only when present
if let nickname {
    print("Hi \\(nickname)")
}

// 2. guard let — early exit (very idiomatic)
func greet(_ nickname: String?) {
    guard let nickname else { return }
    print(nickname.uppercased())
}

// 3. default value
let display = nickname ?? "Anonymous"

// 4. optional chaining
let count = user?.profile?.tags.count

// 5. force unwrap — crashes if nil
let risky = nickname!`,
          ts: `let nickname: string | null = null

// 1. narrowing
if (nickname) {
  console.log(\`Hi \${nickname}\`)
}

// 2. early return
function greet(nickname?: string) {
  if (!nickname) return
  console.log(nickname.toUpperCase())
}

// 3. nullish coalescing
const display = nickname ?? "Anonymous"

// 4. optional chaining
const count = user?.profile?.tags.length

// 5. non-null assertion — lies to compiler
const risky = nickname!`,
          tsLang: 'typescript',
          note: 'Big difference: TS `!` just silences the compiler. Swift `!` actually **crashes** your app at runtime if the value is nil.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Prefer guard let',
          body: '`guard` keeps the "happy path" un-indented. The unwrapped value stays in scope for the rest of the function — unlike `if let`, where it only exists inside the braces.',
        },
        {
          kind: 'quiz',
          id: 'optionals-1',
          question: 'What happens when you write `value!` and `value` is nil?',
          options: [
            'It evaluates to an empty default',
            'The compiler refuses to build',
            'The app crashes at runtime',
            'It is silently ignored',
          ],
          answer: 2,
          explain: 'Force unwrap traps at runtime ("Unexpectedly found nil while unwrapping an Optional value"). Reserve it for values that are truly guaranteed.',
        },
        {
          kind: 'exercise',
          title: 'Unwrap four ways',
          steps: [
            'Write `func findUser(id: Int) -> String?` returning a name for id 1 and nil otherwise.',
            'Call it and handle the result with `if let`, then `guard let`, then `??`.',
            'Use `Int("42")` (which returns `Int?`) and unwrap it safely.',
          ],
          starter: `func findUser(id: Int) -> String? {
    id == 1 ? "Ada" : nil
}`,
        },
      ],
    },
    {
      id: 'structs-classes',
      title: 'Structs vs classes',
      summary: 'Value types vs reference types — the one that trips up JS devs.',
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: 'A `struct` is a **value type**: assigning or passing it makes a copy. A `class` is a **reference type**: every variable points to the same instance (like every JS object). Most of the standard library — `String`, `Array`, `Dictionary` — are structs.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Value semantics in action',
          code: `struct Point { var x: Int; var y: Int }

var a = Point(x: 0, y: 0)
var b = a          // copy
b.x = 10
print(a.x)         // 0  ← a is untouched

class Counter { var value = 0 }

let c1 = Counter()
let c2 = c1        // same instance
c2.value = 10
print(c1.value)    // 10 ← shared`,
        },
        {
          kind: 'compare',
          swift: `struct User {
    let id: Int
    var name: String

    // methods that change a struct must be 'mutating'
    mutating func rename(to newName: String) {
        name = newName
    }
}

// Memberwise initializer is free
var u = User(id: 1, name: "Ada")
u.rename(to: "Grace")`,
          ts: `type User = {
  readonly id: number
  name: string
}

// Immutable-update style you'd use in React
const u: User = { id: 1, name: "Ada" }
const renamed = { ...u, name: "Grace" }`,
          tsLang: 'typescript',
          note: 'Structs give you the immutable-update safety you emulate with spreads in React — enforced by the language.',
        },
        {
          kind: 'table',
          headers: ['', 'struct', 'class'],
          rows: [
            ['Semantics', 'Value (copied)', 'Reference (shared)'],
            ['Inheritance', 'No', 'Yes'],
            ['Initializer', 'Memberwise, free', 'You write init'],
            ['Mutation via let', 'Not allowed', 'Allowed (the reference is constant)'],
            ['Use for', 'Models, data, views', 'Shared state, identity, observable stores'],
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Rule of thumb',
          body: 'Start with a `struct`. Reach for a `class` only when you need shared identity — e.g. an `@Observable` store many views watch.',
        },
        {
          kind: 'quiz',
          id: 'structs-1',
          question: '`var a = [1,2]; var b = a; b.append(3)` — what is `a`?',
          options: ['[1, 2, 3]', '[1, 2]', 'Compile error', 'nil'],
          answer: 1,
          explain: 'Array is a struct, so `b` is an independent copy. (Swift uses copy-on-write under the hood, so it\'s cheap.)',
        },
        {
          kind: 'exercise',
          title: 'See the difference',
          steps: [
            'Write a `struct Task { var title: String; var done: Bool }` and a `class TaskRef` with the same fields.',
            'Copy each into a second variable, mutate the copy, and print both originals.',
            'Add a `mutating func toggle()` to the struct. Try calling it on a `let` instance and read the error.',
          ],
        },
      ],
    },
    {
      id: 'enums',
      title: 'Enums & switch',
      summary: 'Enums with associated values — the idiomatic way to model state.',
      minutes: 7,
      blocks: [
        {
          kind: 'compare',
          swift: `enum LoadState {
    case idle
    case loading
    case loaded([String])
    case failed(Error)
}

func describe(_ state: LoadState) -> String {
    switch state {
    case .idle, .loading:
        return "Waiting…"
    case .loaded(let items):
        return "\\(items.count) items"
    case .failed(let error):
        return error.localizedDescription
    }   // must be exhaustive — no default needed
}`,
          ts: `type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "loaded"; items: string[] }
  | { kind: "failed"; error: Error }

function describe(state: LoadState): string {
  switch (state.kind) {
    case "idle":
    case "loading":
      return "Waiting…"
    case "loaded":
      return \`\${state.items.length} items\`
    case "failed":
      return state.error.message
  }
}`,
          tsLang: 'typescript',
          note: 'Same idea as discriminated unions, but first-class. Swift `switch` must cover every case and does **not** fall through.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Enums can have raw values, methods and computed properties',
          code: `enum Priority: Int, CaseIterable {
    case low = 1, medium, high

    var label: String {
        switch self {
        case .low: "Low"        // single-expression: implicit return
        case .medium: "Medium"
        case .high: "High"
        }
    }
}

Priority.allCases.map(\\.label)   // ["Low", "Medium", "High"]
Priority(rawValue: 3)            // Optional(.high)`,
        },
        {
          kind: 'quiz',
          id: 'enums-1',
          question: 'You add a new case to an enum. What happens to `switch` statements without a `default`?',
          options: [
            'They silently skip the new case',
            'They fall through to the next case',
            'They fail to compile until you handle it',
            'They crash at runtime',
          ],
          answer: 2,
          explain: 'Exhaustiveness checking makes the compiler point you to every place that needs updating — a big reason to avoid `default` on your own enums.',
        },
        {
          kind: 'exercise',
          title: 'Model a screen\'s state',
          steps: [
            'Create `enum ScreenState` with `idle`, `loading`, `loaded([String])`, `empty`, `failed(String)`.',
            'Write a `switch` that returns a user-facing message for each case.',
            'Add a new case and watch the compiler flag the switch.',
          ],
        },
      ],
    },
    {
      id: 'protocols',
      title: 'Protocols & extensions',
      summary: 'Interfaces on steroids, plus Codable for free JSON.',
      minutes: 8,
      blocks: [
        {
          kind: 'compare',
          swift: `protocol Describable {
    var summary: String { get }
}

struct Project: Describable {
    let name: String
    var summary: String { "Project \\(name)" }
}

// Extensions add behavior to ANY type,
// even ones you didn't write
extension Int {
    var isEven: Bool { self % 2 == 0 }
}
4.isEven   // true

// Protocol extensions give default implementations
extension Describable {
    func log() { print(summary) }
}`,
          ts: `interface Describable {
  readonly summary: string
}

class Project implements Describable {
  constructor(public name: string) {}
  get summary() { return \`Project \${this.name}\` }
}

// No safe equivalent — you'd write a helper
const isEven = (n: number) => n % 2 === 0

// Default implementations: abstract class
// or a mixin`,
          tsLang: 'typescript',
        },
        {
          kind: 'text',
          body: 'Protocols you\'ll see constantly: `Identifiable` (has an `id`, needed by `List`/`ForEach`), `Hashable`, `Equatable`, `Codable`, and SwiftUI\'s `View`.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Codable: JSON decoding with zero boilerplate',
          code: `struct Repo: Codable, Identifiable {
    let id: Int
    let name: String
    let stargazersCount: Int
}

let decoder = JSONDecoder()
decoder.keyDecodingStrategy = .convertFromSnakeCase  // stargazers_count → stargazersCount

let repos = try decoder.decode([Repo].self, from: data)`,
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Why it\'s called protocol-oriented',
          body: 'Swift favors composing small protocols + extensions over class inheritance trees. Structs can\'t inherit, but they can conform to any number of protocols.',
        },
        {
          kind: 'quiz',
          id: 'protocols-1',
          question: 'What do you need to conform to so a struct can be shown in a SwiftUI `List` without passing `id:`?',
          options: ['Codable', 'Identifiable', 'Equatable', 'View'],
          answer: 1,
          explain: '`Identifiable` requires an `id` property that SwiftUI uses to diff rows — the same role as React\'s `key`.',
        },
        {
          kind: 'exercise',
          title: 'Decode some JSON',
          steps: [
            'In a Playground, paste a JSON string of 2–3 objects with snake_case keys.',
            'Define a `Codable` struct and decode with `.convertFromSnakeCase`.',
            'Write an `extension` on your struct with a computed `displayName`.',
          ],
          starter: `let json = """
[{"id": 1, "full_name": "Ada Lovelace"}, {"id": 2, "full_name": "Grace Hopper"}]
""".data(using: .utf8)!`,
        },
      ],
    },
    {
      id: 'functions-closures',
      title: 'Functions & closures',
      summary: 'Argument labels, trailing closures, and why SwiftUI looks the way it does.',
      minutes: 7,
      blocks: [
        {
          kind: 'text',
          body: 'Swift functions have **argument labels** — call sites read like sentences. Each parameter has an external label and an internal name; `_` drops the label.',
        },
        {
          kind: 'compare',
          swift: `func move(_ item: String, from source: Int, to destination: Int) {
    print("\\(item): \\(source) → \\(destination)")
}
move("Card", from: 1, to: 3)

// Default values
func greet(_ name: String, excited: Bool = false) -> String {
    excited ? "Hi \\(name)!" : "Hi \\(name)."
}`,
          ts: `function move(item: string, opts: { from: number; to: number }) {
  console.log(\`\${item}: \${opts.from} → \${opts.to}\`)
}
move("Card", { from: 1, to: 3 })

function greet(name: string, excited = false): string {
  return excited ? \`Hi \${name}!\` : \`Hi \${name}.\`
}`,
          tsLang: 'typescript',
          note: 'Labels are part of the function\'s name: `move(_:from:to:)`. You can\'t reorder or omit them.',
        },
        {
          kind: 'compare',
          swift: `let numbers = [1, 2, 3, 4]

let doubled = numbers.map { $0 * 2 }
let evens = numbers.filter { n in n % 2 == 0 }
let total = numbers.reduce(0, +)
let names = users.map(\\.name)       // key path

// Trailing closure: last closure arg goes outside ()
Button("Save") {
    save()
}`,
          ts: `const numbers = [1, 2, 3, 4]

const doubled = numbers.map(n => n * 2)
const evens = numbers.filter(n => n % 2 === 0)
const total = numbers.reduce((a, b) => a + b, 0)
const names = users.map(u => u.name)

// JSX equivalent
<button onClick={() => save()}>Save</button>`,
          tsLang: 'tsx',
          note: '`$0`, `$1` are shorthand argument names. Trailing closures are why SwiftUI code reads like a DSL.',
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Closures capture references',
          body: 'Inside a **class**, a stored closure that references `self` can create a retain cycle (memory leak). You\'ll see `[weak self]` in UIKit code. SwiftUI views are structs, so you rarely need it there.',
        },
        {
          kind: 'quiz',
          id: 'closures-1',
          question: 'Given `func send(_ msg: String, to user: String)`, which call is valid?',
          options: [
            'send(msg: "hi", user: "ada")',
            'send("hi", to: "ada")',
            'send("hi", "ada")',
            'send(to: "ada", "hi")',
          ],
          answer: 1,
          explain: '`_` removes the first label; the second parameter\'s external label is `to`. Labels must appear in order.',
        },
        {
          kind: 'exercise',
          title: 'Labels and higher-order functions',
          steps: [
            'Write `func schedule(_ title: String, on day: String, at hour: Int)` and call it.',
            'Given an array of task structs, use `filter`, `map`, and `sorted(by:)` to list open task titles alphabetically.',
            'Write a function that takes a closure parameter `completion: (Bool) -> Void` and call it with a trailing closure.',
          ],
        },
      ],
    },
    {
      id: 'errors',
      title: 'Error handling',
      summary: '`throws`, `try`, `do/catch` — errors you can\'t ignore.',
      minutes: 5,
      blocks: [
        {
          kind: 'compare',
          swift: `enum APIError: Error {
    case badStatus(Int)
    case emptyBody
}

func load() throws -> Data {
    throw APIError.badStatus(500)
}

do {
    let data = try load()
} catch APIError.badStatus(let code) {
    print("Server said \\(code)")
} catch {
    print("Other: \\(error)")   // implicit 'error'
}

let maybe = try? load()   // Data? — nil on error
let sure  = try! load()   // crash on error`,
          ts: `class APIError extends Error {
  constructor(public status: number) { super() }
}

function load(): Uint8Array {
  throw new APIError(500)
}

try {
  const data = load()
} catch (e) {
  if (e instanceof APIError) {
    console.log(\`Server said \${e.status}\`)
  } else {
    console.log("Other", e)
  }
}`,
          tsLang: 'typescript',
          note: 'In Swift, a throwing call **must** be marked with `try`, so errors are visible at every call site. TS lets you forget.',
        },
        {
          kind: 'quiz',
          id: 'errors-1',
          question: 'What type does `try? load()` produce if `load()` returns `Data`?',
          options: ['Data', 'Data?', 'Result<Data, Error>', 'Error?'],
          answer: 1,
          explain: '`try?` converts a thrown error into nil, so the result becomes optional.',
        },
        {
          kind: 'exercise',
          title: 'Throw and catch',
          steps: [
            'Define an `enum ValidationError: Error` with two cases, one carrying a `String`.',
            'Write `func validate(email: String) throws` that throws for empty or missing "@".',
            'Call it three ways: `do/catch`, `try?`, and see what `try!` does on bad input.',
          ],
        },
      ],
    },
    {
      id: 'concurrency',
      title: 'Concurrency',
      summary: 'async/await, Task, actors, and @MainActor.',
      minutes: 9,
      blocks: [
        {
          kind: 'compare',
          swift: `func fetchUser(id: Int) async throws -> User {
    let url = URL(string: "https://api.example.com/users/\\(id)")!
    let (data, _) = try await URLSession.shared.data(from: url)
    return try JSONDecoder().decode(User.self, from: data)
}

// Run two requests in parallel
async let a = fetchUser(id: 1)
async let b = fetchUser(id: 2)
let users = try await [a, b]

// Start async work from sync code
Task {
    let user = try await fetchUser(id: 1)
}`,
          ts: `async function fetchUser(id: number): Promise<User> {
  const res = await fetch(\`https://api.example.com/users/\${id}\`)
  return res.json()
}

// Parallel
const users = await Promise.all([
  fetchUser(1),
  fetchUser(2),
])

// Fire from sync code
void (async () => {
  const user = await fetchUser(1)
})()`,
          tsLang: 'typescript',
          note: 'Note the order: `try await`. Swift is multithreaded — unlike JS\'s single event loop — so the compiler also checks thread safety.',
        },
        {
          kind: 'text',
          body: '**Actors** protect their mutable state: only one task can touch it at a time, and outside callers must `await`. **`@MainActor`** is the special actor for the UI thread — all UI updates must happen there.',
        },
        {
          kind: 'code',
          lang: 'swift',
          code: `actor ImageCache {
    private var store: [URL: Data] = [:]
    func get(_ url: URL) -> Data? { store[url] }
    func set(_ url: URL, _ data: Data) { store[url] = data }
}

let cache = ImageCache()
await cache.set(url, data)        // outside access needs await

@MainActor
@Observable
final class FeedModel {
    var items: [Item] = []
    func refresh() async {
        items = (try? await api.items()) ?? []   // safe: we're on main
    }
}`,
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Swift 6 strict concurrency',
          body: 'You will hit errors about **Sendable** and "data races". They\'re annoying at first but they catch real bugs. Default move: put view models on `@MainActor`, use `struct`s for data passed between tasks, and use `actor` for shared mutable state.',
        },
        {
          kind: 'quiz',
          id: 'concurrency-1',
          question: 'Why does Swift need actors when JavaScript gets by without them?',
          options: [
            'Swift has no Promises',
            'Swift code can run on multiple threads simultaneously',
            'Actors are required for networking',
            'They make code run faster',
          ],
          answer: 1,
          explain: 'JS runs your code on one event loop, so two callbacks never touch state at the same time. Swift tasks can run in parallel on many threads, so shared mutable state needs protection.',
        },
        {
          kind: 'exercise',
          title: 'Fetch real data',
          steps: [
            'Write an `async throws` function that fetches `https://api.github.com/users/apple/repos` and decodes it.',
            'Call it inside `Task { }` in a Playground and print the repo names.',
            'Use `async let` to fetch two different users in parallel.',
          ],
        },
      ],
    },
  ],
}
