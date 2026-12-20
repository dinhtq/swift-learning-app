/**
 * Flash cards for the reels-style /flash-cards page.
 * `front`, `options` and `back` support the tiny inline markdown in components/Inline.tsx.
 */

export type DeckId = 'swift' | 'swiftui' | 'mindset'

export interface Deck {
  id: DeckId
  title: string
  emoji: string
}

export type SubDeckId =
  | 'basics'
  | 'optionals'
  | 'structs-classes'
  | 'enums-protocols'
  | 'concurrency'
  | 'state-data'
  | 'views-layout'
  | 'runtime-shipping'
  | 'security'
  | 'ux-real-world'

/** A topic inside a group, picked in the deck library. */
export interface SubDeck {
  id: SubDeckId
  /** The group it belongs to; drives the card colours. */
  group: DeckId
  title: string
  emoji: string
}

export interface FlashCard {
  id: string
  /** The group (Swift, SwiftUI, Mobile mindset). */
  deck: DeckId
  subdeck: SubDeckId
  /** The question. */
  front: string
  /** 2–4 choices; order is shuffled on screen. */
  options: string[]
  /** Index into `options` of the correct choice. */
  answer: number
  /** Explanation shown on the back after answering. */
  back: string
  /** Optional Swift snippet shown on the back. */
  code?: string
  /** Optional lesson id to jump to for the full explanation. */
  lesson?: string
}

export const decks: Deck[] = [
  { id: 'swift', title: 'Swift', emoji: '🧡' },
  { id: 'swiftui', title: 'SwiftUI', emoji: '🧩' },
  { id: 'mindset', title: 'Mobile mindset', emoji: '📱' },
]

export const subDecks: SubDeck[] = [
  { id: 'basics', group: 'swift', title: 'Basics', emoji: '🔤' },
  { id: 'optionals', group: 'swift', title: 'Optionals', emoji: '❓' },
  { id: 'structs-classes', group: 'swift', title: 'Structs & classes', emoji: '🧱' },
  { id: 'enums-protocols', group: 'swift', title: 'Enums, errors, protocols', emoji: '🧭' },
  { id: 'concurrency', group: 'swift', title: 'Concurrency', emoji: '⚡️' },
  { id: 'state-data', group: 'swiftui', title: 'State & data', emoji: '🔄' },
  { id: 'views-layout', group: 'swiftui', title: 'Views, layout, navigation', emoji: '📐' },
  { id: 'runtime-shipping', group: 'mindset', title: 'Runtime & shipping', emoji: '🚀' },
  { id: 'security', group: 'mindset', title: 'Security & permissions', emoji: '🔐' },
  { id: 'ux-real-world', group: 'mindset', title: 'UX in the real world', emoji: '👍' },
]

export const cards: FlashCard[] = [
  // ---------- Swift ----------
  {
    id: 'let-var',
    deck: 'swift',
    subdeck: 'basics',
    front: "`let` vs `var` — which should be your default?",
    options: [
      "`let`",
      "`var`",
      "Either — there's no difference",
      "`static var`",
    ],
    answer: 0,
    back: "**`let`**. Constants are the default; reach for `var` only when the value really changes. The compiler warns when a `var` is never mutated. Think `const` by default in TS.",
    lesson: 'basics',
  },
  {
    id: 'type-inference',
    deck: 'swift',
    subdeck: 'basics',
    front: "After `var n = 8`, what happens with `n = \"eight\"`?",
    options: [
      "`n` becomes a `String`",
      "It won't compile, because `n` is an `Int`",
      "It compiles, but crashes when it runs",
      "`n` becomes `nil`",
    ],
    answer: 1,
    back: "Swift **infers** the type from the first value, so `n` is an `Int` from then on. Leaving the type off doesn't make it dynamic.",
    code: `var n = 8        // Int (inferred)
var price = 8.5  // Double
n = "eight"      // ❌ compile error`,
    lesson: 'basics',
  },
  {
    id: 'annotation-needed',
    deck: 'swift',
    subdeck: 'basics',
    front: "Which line fails to compile?",
    options: [
      "`var n = 8`",
      "`var name = \"Json\"`",
      "`var ids = [1, 2]`",
      "`var items = []`",
    ],
    answer: 3,
    back: "An empty `[]` gives Swift **nothing to infer from**: an array of what? The same goes for a bare `nil`, or a variable with no value yet. Write the type.",
    code: `var items: [String] = []
var nickname: String? = nil
var count: Int          // no value yet`,
    lesson: 'basics',
  },
  {
    id: 'override-inference',
    deck: 'swift',
    subdeck: 'basics',
    front: "You want `total` to start at 8 but be a `Double`. What do you write?",
    options: [
      "`var total = 8`",
      "`var total: Double = 8`",
      "`var total = 8 as Int`",
      "`var total: Int = 8.0`",
    ],
    answer: 1,
    back: "A whole number is inferred as `Int` by default. An **annotation** overrides that. Swift won't convert an `Int` variable to `Double` for you later.",
    code: `var total: Double = 8
total += 0.5     // ✅ 8.5`,
    lesson: 'basics',
  },
  {
    id: 'empty-vs-nil-array',
    deck: 'swift',
    subdeck: 'optionals',
    front: "How does `var a: [String] = []` differ from `var b: [String]? = nil`?",
    options: [
      "They're the same thing",
      "`a` is an empty array; `b` is no array at all",
      "`a` is `nil` until you append to it",
      "`b` is an array holding one `nil`",
    ],
    answer: 1,
    back: "`[]` is a real array with **zero items**. `nil` means there's **no array**, and only an optional type (`?`) can hold it.",
    code: `a.append("Fizz")   // ✅ one item
b?.append("Fizz")  // does nothing: b is still nil`,
    lesson: 'optionals',
  },
  {
    id: 'optional-meaning',
    deck: 'swift',
    subdeck: 'optionals',
    front: "What does the `?` in `String?` actually mean?",
    options: [
      "It's a nullable `String` you can use directly, like JS",
      "It's either `.some(String)` or `nil`, and must be unwrapped",
      "The string may be empty",
      "It's lazily initialized",
    ],
    answer: 1,
    back: "It's an **Optional**: an enum that is either `.some(String)` or `.none` (`nil`). Unlike `undefined` in JS, you can't use it as a `String` until you unwrap it — the compiler forces you to handle the missing case.",
    lesson: 'optionals',
  },
  {
    id: 'guard-let',
    deck: 'swift',
    subdeck: 'optionals',
    front: "When do you reach for `guard let` instead of `if let`?",
    options: [
      "When you only need the value inside a small block",
      "When the function can't continue without the value",
      "Only when the value is a class",
      "Only inside loops",
    ],
    answer: 1,
    back: "When the function **can't continue** without the value. `guard` unwraps for the rest of the scope and must exit (`return`, `throw`) in its `else`. It keeps the happy path un-indented — an early return in TS.",
    code: `func load(id: String?) {
    guard let id else { return }
    fetch(id) // id is a String here
}`,
    lesson: 'optionals',
  },
  {
    id: 'force-unwrap',
    deck: 'swift',
    subdeck: 'optionals',
    front: "Why is `value!` a code smell?",
    options: [
      "It's slower than `if let`",
      "It copies the value",
      "It crashes the app if the value is `nil`",
      "It's deprecated in Swift 6",
    ],
    answer: 2,
    back: "Force-unwrapping a `nil` **crashes the app**. On mobile a crash is a one-star review. Prefer `if let`, `guard let`, `??` defaults, or optional chaining `a?.b`. Keep `!` for things that truly can't be nil (e.g. a bundled resource).",
    lesson: 'optionals',
  },
  {
    id: 'wrapping',
    deck: 'swift',
    subdeck: 'optionals',
    front: "What does it mean to **wrap** a value?",
    options: [
      "Putting it inside an Optional, which can also be `nil`",
      "Converting it to a `String`",
      "Making it a constant",
      "Copying it into a closure",
    ],
    answer: 0,
    back: "**Wrapping** puts a value inside an Optional, a box that holds either a value or `nil`. Swift does it for you when you assign a plain value to an optional type.",
    code: `var name: String? = "Json" // wrapped: .some("Json")
name = nil                 // empty box`,
    lesson: 'optionals',
  },
  {
    id: 'unwrapping',
    deck: 'swift',
    subdeck: 'optionals',
    front: "`let name: String? = \"Json\"` — which line safely **unwraps** it?",
    options: [
      "`let text: String = name`",
      "`if let name { print(name.count) }`",
      "`print(name!.count)`",
      "`print(name.count)`",
    ],
    answer: 1,
    back: "**`if let`** checks the box and, if there's a value, gives you a plain `String` inside the braces. `name!` also unwraps, but crashes on `nil`. The other two don't compile.",
    code: `if let name {
    print(name.count) // name is a String here
} else {
    print("No name")
}`,
    lesson: 'optionals',
  },
  {
    id: 'nil-coalescing',
    deck: 'swift',
    subdeck: 'optionals',
    front: "`let nickname: String? = nil` — what is `nickname ?? \"Guest\"`?",
    options: [
      "`nil`",
      "`Optional(\"Guest\")`",
      "`\"Guest\"`, a plain `String`",
      "A crash",
    ],
    answer: 2,
    back: "**`??`** unwraps the value, or uses the fallback when it's `nil`. With a non-optional fallback, the result is a plain `String`. Same idea as `??` in TS.",
    lesson: 'optionals',
  },
  {
    id: 'optional-chaining',
    deck: 'swift',
    subdeck: 'optionals',
    front: "`let name: String? = \"Json\"` — what type is `name?.count`?",
    options: [
      "`Int`",
      "`Int?`",
      "`String?`",
      "`Bool`",
    ],
    answer: 1,
    back: "**`Int?`**. Optional chaining reads through the box without fully unwrapping, so the result is still wrapped: `nil` if `name` is `nil`.",
    lesson: 'optionals',
  },
  {
    id: 'struct-vs-class',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "`struct` or `class` for a model type?",
    options: [
      "`class`, always",
      "`struct`, unless you need identity or a shared reference",
      "`enum`",
      "`protocol`",
    ],
    answer: 1,
    back: "Default to **`struct`**. Structs are value types — copied on assignment, so no shared mutable state surprises. Use `class` when you need identity, shared reference, or inheritance (or `@Observable` models).",
    lesson: 'structs-classes',
  },
  {
    id: 'mutating',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "Why does a struct method need the `mutating` keyword?",
    options: [
      "It makes the method `async`",
      "It lets the method change the struct's own properties",
      "It marks the method as overridable",
      "It makes the method thread-safe",
    ],
    answer: 1,
    back: "Struct methods can't change `self` by default. `mutating` marks that the method replaces the value — and it only works on a `var`, never a `let` instance.",
    code: `struct Counter {
    var count = 0
    mutating func increment() { count += 1 }
}`,
    lesson: 'structs-classes',
  },
  {
    id: 'struct-copy-on-assign',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "`Point` is a **struct**. After this code, what is `a.x`?",
    options: [
      "`1`",
      "`9`",
      "It won't compile",
      "`nil`",
    ],
    answer: 0,
    back: "**`1`**. Assigning a struct makes an independent **copy**, so changing `b` never touches `a`. That's value semantics.",
    code: `struct Point { var x: Int }
var a = Point(x: 1)
var b = a
b.x = 9
print(a.x) // 1`,
    lesson: 'structs-classes',
  },
  {
    id: 'class-shared-reference',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "Now `Point` is a **class**. Same code. What is `a.x`?",
    options: [
      "`1`",
      "`9`",
      "It won't compile",
      "`nil`",
    ],
    answer: 1,
    back: "**`9`**. Assigning a class instance copies the **reference**, not the object. `a` and `b` point at the same instance, like two variables holding the same JS object.",
    code: `final class Point { var x: Int; init(x: Int) { self.x = x } }
let a = Point(x: 1)
let b = a
b.x = 9
print(a.x) // 9`,
    lesson: 'structs-classes',
  },
  {
    id: 'let-struct-vs-class',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "With `let`, which line fails to compile? (`Point` has `var x`)",
    options: [
      "`let p = PointStruct(x: 1); p.x = 2`",
      "`let p = PointClass(x: 1); p.x = 2`",
      "Both fail",
      "Neither fails",
    ],
    answer: 0,
    back: "The **struct** line fails. A `let` struct is fully immutable, properties included. A `let` class only freezes the *reference*: you can't point it elsewhere, but you can still mutate the object it points to.",
    lesson: 'structs-classes',
  },
  {
    id: 'identity-operator',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "Which operator asks \"are these the very same instance?\"",
    options: [
      "`==`",
      "`===`",
      "`~=`",
      "`is`",
    ],
    answer: 1,
    back: "**`===`** compares object identity, so it only works on **classes**. Structs have no identity, only values, so you compare them with `==` (via `Equatable`).",
    code: `let a = Point(x: 1)
let b = a
a === b // true: same instance`,
    lesson: 'structs-classes',
  },
  {
    id: 'inheritance-only-classes',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "Which of these can inherit from another type?",
    options: [
      "A `struct`",
      "An `enum`",
      "A `class`",
      "All of them",
    ],
    answer: 2,
    back: "Only **classes** support inheritance. Structs and enums share behavior through **protocols** and extensions instead, which is a big reason Swift favors them.",
    lesson: 'structs-classes',
  },
  {
    id: 'memberwise-init',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "A type has `var name: String` and `var age: Int` with no defaults and no `init`. Which compiles?",
    options: [
      "A `struct`: it gets a memberwise init for free",
      "A `class`: it gets a memberwise init for free",
      "Both get one automatically",
      "Neither compiles",
    ],
    answer: 0,
    back: "The **struct** gets `User(name:age:)` automatically. A **class** must declare its own `init` when properties have no defaults, or it won't compile.",
    code: `struct User { var name: String; var age: Int }
let u = User(name: "Ada", age: 36)`,
    lesson: 'structs-classes',
  },
  {
    id: 'deinit-classes',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "Which type can have a `deinit` that runs when it's freed?",
    options: [
      "`struct`",
      "`class`",
      "Both `struct` and `class`",
      "`enum`",
    ],
    answer: 1,
    back: "Only **classes** have `deinit`. They're reference-counted by ARC, so there's a moment when the last reference goes away. Values like structs are just copied or discarded.",
    lesson: 'structs-classes',
  },
  {
    id: 'function-mutates-class',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "A function takes a parameter and does `item.count += 1`. When does the caller see the change?",
    options: [
      "Always, for structs and classes",
      "Never, parameters are always copies",
      "Only when `item` is a class instance",
      "Only when `item` is a struct passed as `inout`",
    ],
    answer: 2,
    back: "For a **class**, the function gets the same reference, so the caller sees the change. A **struct** parameter is an immutable copy (that line won't even compile) unless you take it `inout`. Value types make it obvious what a function can touch.",
    lesson: 'structs-classes',
  },
  {
    id: 'struct-holding-class',
    deck: 'swift',
    subdeck: 'structs-classes',
    front: "A struct has a `let model: Model` property, and `Model` is a class. You copy the struct. What happens to `model`?",
    options: [
      "The copy gets its own deep copy of the `Model`",
      "Both structs share the same `Model` instance",
      "It won't compile",
      "The original's `model` becomes `nil`",
    ],
    answer: 1,
    back: "Copying a struct copies its stored properties, and a class property is just a reference. So both copies **share one `Model`**. A struct isn't fully value-like if it holds class references, which is a common source of surprise bugs.",
    lesson: 'structs-classes',
  },
  {
    id: 'enum-associated',
    deck: 'swift',
    subdeck: 'enums-protocols',
    front: "What's the Swift equivalent of a TS discriminated union?",
    options: [
      "A `class` hierarchy",
      "A `struct` with optional fields",
      "An `enum` with associated values",
      "A `typealias` for `Any`",
    ],
    answer: 2,
    back: "An **enum with associated values**. `switch` must be exhaustive, so adding a case makes the compiler show you every place to update.",
    code: `enum LoadState {
    case loading
    case loaded([Threat])
    case failed(Error)
}`,
    lesson: 'enums',
  },
  {
    id: 'throws',
    deck: 'swift',
    subdeck: 'enums-protocols',
    front: "How do you call a function marked `throws`?",
    options: [
      "Call it normally",
      "With `await`",
      "With `try`, inside `do/catch` or a throwing caller",
      "Wrap it in `Result` first",
    ],
    answer: 2,
    back: "With **`try`** inside a `do { } catch { }`, or propagate it by marking the caller `throws`. `try?` turns the error into `nil`; `try!` crashes on error (avoid).",
    lesson: 'errors',
  },
  {
    id: 'protocol',
    deck: 'swift',
    subdeck: 'enums-protocols',
    front: "A `protocol` is closest to what in TypeScript?",
    options: [
      "An abstract class only",
      "An interface",
      "A namespace",
      "A decorator",
    ],
    answer: 1,
    back: "An **interface** — but types opt in explicitly (`struct A: Codable`), and protocol extensions can ship default implementations. Swift leans on protocols over inheritance.",
    lesson: 'protocols',
  },
  {
    id: 'some-any',
    deck: 'swift',
    subdeck: 'enums-protocols',
    front: "`some View` vs `any View` — what's the difference?",
    options: [
      "They're aliases for the same thing",
      "`some` is one hidden concrete type; `any` is a runtime box",
      "`any` is faster than `some`",
      "`some` means the value is optional",
    ],
    answer: 1,
    back: "`some` = **one specific concrete type**, hidden from the caller but known to the compiler (fast, static). `any` = a **box** that can hold different types at runtime (dynamic, slower). SwiftUI's `body` uses `some View`.",
    lesson: 'protocols',
  },
  {
    id: 'weak-self',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "Why do you see `[weak self]` in closures?",
    options: [
      "Closures can't access `self` otherwise",
      "To run the closure on the main thread",
      "To avoid a retain cycle under ARC",
      "To copy `self` into the closure",
    ],
    answer: 2,
    back: "Swift uses **ARC**, not a garbage collector. A class that stores a closure which captures `self` strongly forms a **retain cycle** — neither is ever freed. `[weak self]` breaks the loop.",
    code: `timer = Timer.scheduledTimer(withTimeInterval: 1, repeats: true) { [weak self] _ in
    self?.tick()
}`,
    lesson: 'functions-closures',
  },
  {
    id: 'async-let',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "How do you run two async calls in parallel (like `Promise.all`)?",
    options: [
      "Two `await`s in a row",
      "`async let` both, then `await` them together",
      "`DispatchQueue.main.async`",
      "`Task.sleep` between calls",
    ],
    answer: 1,
    back: "**`async let`** starts each child task immediately; `await` them together. Use a `TaskGroup` for a dynamic number of tasks.",
    code: `async let user = api.user()
async let feed = api.feed()
let (u, f) = try await (user, feed)`,
    lesson: 'structured-concurrency',
  },
  {
    id: 'main-actor',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "What does `@MainActor` guarantee?",
    options: [
      "The code runs on a background thread",
      "The function is only called once",
      "The code runs on the main thread",
      "The value is immutable",
    ],
    answer: 2,
    back: "Code runs on the **main thread**, where all UI updates must happen. The compiler checks this — in Swift 6 touching UI state from a background context is a compile error, not a flaky bug.",
    lesson: 'actors',
  },
  {
    id: 'actor',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "What problem does an `actor` solve?",
    options: [
      "Memory leaks",
      "Data races on shared mutable state",
      "Slow rendering",
      "Network retries",
    ],
    answer: 1,
    back: "**Data races.** An actor serializes access to its mutable state — only one task touches it at a time, and callers from outside must `await`. Like a class with a built-in lock the compiler enforces.",
    lesson: 'actors',
  },
  {
    id: 'task-group',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "When do you reach for a task group instead of `async let`?",
    options: [
      "When the number of tasks is only known at runtime",
      "When the tasks must run in order",
      "When the work must stay on the main thread",
      "Never: they are the same thing",
    ],
    answer: 0,
    back: "`async let` is for a **fixed** number of child tasks. A **task group** (`withTaskGroup`) handles a loop of unknown length, like `Promise.all(ids.map(...))`. Results arrive in completion order, not input order.",
    lesson: 'structured-concurrency',
  },
  {
    id: 'cancel-cooperative',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "You call `task.cancel()` on a task stuck in a tight loop of your own code. What happens?",
    options: [
      "The loop stops immediately",
      "Nothing, until the loop checks `Task.isCancelled` or calls `Task.checkCancellation()`",
      "The app crashes",
      "The task is moved to the main thread",
    ],
    answer: 1,
    back: "Cancellation is **cooperative**. It sets a flag; `URLSession` and `Task.sleep` check it for you, but your own loops must check it. Same idea as checking `signal.aborted` in JS.",
    code: `while !Task.isCancelled {
    // ...work...
    await Task.yield()
}`,
    lesson: 'structured-concurrency',
  },
  {
    id: 'actor-reentrancy',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "An actor method hits an `await` halfway through. What can happen at that point?",
    options: [
      "Nothing: the actor is locked until the method returns",
      "Another call into the actor can run, so its state may have changed when you resume",
      "The method is cancelled",
      "The actor moves to the main thread",
    ],
    answer: 1,
    back: "Actors are **reentrant**. They prevent data races, not logical races: check-then-act across an `await` can still go wrong. Fix it by tracking the in-flight `Task` so later callers join it.",
    lesson: 'actors',
  },
  {
    id: 'sendable',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "What does the `Sendable` protocol promise?",
    options: [
      "The type can be encoded to JSON",
      "The type is safe to share across concurrency domains without data races",
      "The type is always a struct",
      "The type is only used on the main actor",
    ],
    answer: 1,
    back: "**Sendable** is the compiler's checked version of \"safe to hand to another task\". Structs of Sendable fields and actors qualify; mutable classes do not. It plays the role that copying plays in a JS `postMessage`.",
    lesson: 'sendable',
  },
  {
    id: 'await-thread',
    deck: 'swift',
    subdeck: 'concurrency',
    front: "What is the biggest difference between `await` in JavaScript and in Swift?",
    options: [
      "Swift's `await` blocks the thread",
      "In Swift, other tasks can be running at the same instant on other threads",
      "JavaScript's `await` is faster",
      "There is no difference",
    ],
    answer: 1,
    back: "JS has one thread: while you wait, only the event loop runs. Swift runs tasks on a **thread pool**, so after an `await` your code may resume on another thread, and shared state needs actors or `Sendable` types.",
    lesson: 'concurrency-models',
  },

  // ---------- SwiftUI ----------
  {
    id: 'view-is-struct',
    deck: 'swiftui',
    subdeck: 'views-layout',
    front: "A SwiftUI `View` is a struct. Why does that matter?",
    options: [
      "Views live as long as the screen does",
      "Views are cheap descriptions SwiftUI recreates often",
      "Structs render faster on the GPU",
      "Structs can't hold any state",
    ],
    answer: 1,
    back: "Views are **cheap descriptions**, not live objects (no DOM nodes). SwiftUI recreates them constantly and diffs the result. Never store long-lived work in a view's `init` — it can run many times.",
    lesson: 'views',
  },
  {
    id: 'state',
    deck: 'swiftui',
    subdeck: 'state-data',
    front: "`@State` is SwiftUI's version of which React hook?",
    options: [
      "`useRef`",
      "`useContext`",
      "`useState`",
      "`useMemo`",
    ],
    answer: 2,
    back: "**`useState`**. It's local, view-owned state; changing it re-renders `body`. Keep it `private` — if a parent needs it, the parent should own it and pass a `@Binding`.",
    code: `@State private var isOn = false`,
    lesson: 'state',
  },
  {
    id: 'binding',
    deck: 'swiftui',
    subdeck: 'state-data',
    front: "What's a `@Binding` and how do you create one?",
    options: [
      "A copy of the parent's state",
      "A read-write reference to state someone else owns",
      "A global variable",
      "A one-way, read-only prop",
    ],
    answer: 1,
    back: "A **read-write reference** to state owned by someone else — like passing `value` + `onChange` as one prop. Create it with `$`: `Toggle(\"Alerts\", isOn: $isOn)`.",
    lesson: 'state',
  },
  {
    id: 'observable',
    deck: 'swiftui',
    subdeck: 'state-data',
    front: "How do you share a model across many views?",
    options: [
      "A global `var`",
      "`@State` duplicated in every view",
      "An `@Observable` class, owned once and passed down",
      "`NotificationCenter` broadcasts",
    ],
    answer: 2,
    back: "Mark a class **`@Observable`**. SwiftUI tracks which properties each `body` reads and only re-renders those views. Own it with `@State` at the top, pass it down or put it in the `.environment`.",
    code: `@Observable final class FeedModel {
    var threats: [Threat] = []
}`,
    lesson: 'observable',
  },
  {
    id: 'environment',
    deck: 'swiftui',
    subdeck: 'state-data',
    front: "What's the SwiftUI equivalent of React Context?",
    options: [
      "`@Binding`",
      "The environment: `.environment` / `@Environment`",
      "`UserDefaults`",
      "A singleton",
    ],
    answer: 1,
    back: "The **environment**. Inject with `.environment(model)` and read with `@Environment(FeedModel.self) var model`. System values like `colorScheme` and `dismiss` come through it too.",
    lesson: 'observable',
  },
  {
    id: 'task-modifier',
    deck: 'swiftui',
    subdeck: 'state-data',
    front: "Where should a screen kick off its data load?",
    options: [
      "In the view's `init`",
      "Inside `body`",
      "In `.task { }`",
      "In a `static let`",
    ],
    answer: 2,
    back: "In **`.task { }`**, not `init` or `onAppear`. It's async-friendly and **auto-cancels** when the view disappears. `.task(id: query)` restarts when `query` changes — like `useEffect` with deps.",
    code: `List(model.threats) { ThreatRow($0) }
    .task { await model.load() }`,
    lesson: 'observable',
  },
  {
    id: 'modifier-order',
    deck: 'swiftui',
    subdeck: 'views-layout',
    front: "Does modifier order matter? `.padding().background(.red)` vs `.background(.red).padding()`",
    options: [
      "No — modifiers are applied as a set",
      "Yes — each modifier wraps the view, so order changes the result",
      "Only for animations",
      "Only on iPad",
    ],
    answer: 1,
    back: "**Yes.** Each modifier wraps the view in a new one. The first paints red *behind the padding*; the second pads *outside* the red. Read them inside-out.",
    lesson: 'layout',
  },
  {
    id: 'layout-negotiation',
    deck: 'swiftui',
    subdeck: 'views-layout',
    front: "How does SwiftUI layout differ from CSS?",
    options: [
      "Cascading styles, like CSS",
      "Absolute positioning by default",
      "Parent proposes a size, child picks its size, parent places it",
      "Flexbox with margins",
    ],
    answer: 2,
    back: "It's a **negotiation**: the parent proposes a size, the child picks its own size, the parent places it. No cascading styles, no margins. Use `Spacer`, `.frame(maxWidth: .infinity)` and stacks instead of flexbox.",
    lesson: 'layout',
  },
  {
    id: 'navigation-stack',
    deck: 'swiftui',
    subdeck: 'views-layout',
    front: "How do you do push navigation (like a router)?",
    options: [
      "`TabView`",
      "`.sheet`",
      "`NavigationStack` with `.navigationDestination`",
      "Setting `window.location`",
    ],
    answer: 2,
    back: "**`NavigationStack`** with `NavigationLink(value:)` and `.navigationDestination(for:)`. Bind a `path` array to push or pop programmatically — handy for deep links.",
    lesson: 'navigation',
  },
  {
    id: 'list-identity',
    deck: 'swiftui',
    subdeck: 'views-layout',
    front: "Why must items in a `List` / `ForEach` be `Identifiable`?",
    options: [
      "So SwiftUI can track rows across updates — like React's `key`",
      "So the list can be sorted",
      "So the items are `Codable`",
      "It's required for dark mode",
    ],
    answer: 0,
    back: "SwiftUI needs **stable identity** to animate inserts and keep state attached to the right row — exactly like React's `key`. Never use array indices for data that can reorder.",
    lesson: 'views',
  },
  {
    id: 'preview',
    deck: 'swiftui',
    subdeck: 'views-layout',
    front: "What's the fastest UI feedback loop in Xcode?",
    options: [
      "Re-running on the simulator every change",
      "`#Preview` in the Xcode canvas",
      "TestFlight builds",
      "`print` debugging",
    ],
    answer: 1,
    back: "**`#Preview`**. Render a view with fake data right in the canvas — use several previews for empty, loading, error, dark mode and large Dynamic Type. It's your Storybook.",
    lesson: 'tooling',
  },

  // ---------- Mobile mindset ----------
  {
    id: 'killed-anytime',
    deck: 'mindset',
    subdeck: 'runtime-shipping',
    front: "The user swipes to Messages for 10 minutes. Is your app still running?",
    options: [
      "Yes — it keeps running until the user quits",
      "Assume not: it may be suspended or terminated",
      "Only if it's on Wi-Fi",
      "Yes, for exactly 10 more minutes",
    ],
    answer: 1,
    back: "**Assume not.** iOS suspends backgrounded apps and may terminate them for memory with no warning. Save state when `scenePhase` becomes `.background` and restore it on launch so it feels like nothing happened.",
    lesson: 'lifecycle',
  },
  {
    id: 'main-thread',
    deck: 'mindset',
    subdeck: 'runtime-shipping',
    front: "How long do you have to draw a frame on a 120 Hz iPhone or iPad?",
    options: [
      "About 100 ms",
      "About 1 second",
      "About 8 ms",
      "As long as you need",
    ],
    answer: 2,
    back: "About **8 ms** (16 ms at 60 Hz). Any parsing, image decoding or disk I/O on the main thread shows up as a dropped frame. Keep the main actor for UI; push heavy work to background tasks.",
    lesson: 'actors',
  },
  {
    id: 'no-hotfix',
    deck: 'mindset',
    subdeck: 'runtime-shipping',
    front: "You find a bug after release. How fast can you ship the fix?",
    options: [
      "Instantly, like a web deploy",
      "Within minutes, via TestFlight for everyone",
      "After App Review — and users update slowly",
      "Never",
    ],
    answer: 2,
    back: "Not instantly. Builds go through **App Review**, and many users don't update for weeks. So: test harder before shipping, and use **server-driven config / feature flags** as your kill switch for risky features.",
    lesson: 'signing',
  },
  {
    id: 'many-versions',
    deck: 'mindset',
    subdeck: 'runtime-shipping',
    front: "Unlike the web, how many versions of your app are live at once?",
    options: [
      "One — everyone updates instantly",
      "Two at most",
      "Many — old builds keep calling your API",
      "It depends on the browser",
    ],
    answer: 2,
    back: "**Many.** Old builds keep calling your backend for months. APIs must stay backward compatible — add fields, don't rename or remove them, and version endpoints.",
  },
  {
    id: 'offline',
    deck: 'mindset',
    subdeck: 'ux-real-world',
    front: "What should a screen show on a subway with no signal?",
    options: [
      "Cached data with a timestamp, retrying later",
      "A blank screen",
      "An endless spinner",
      "A crash report",
    ],
    answer: 0,
    back: "**Something useful.** Cache the last good data, show it with a timestamp, and retry when connectivity returns. Every network call needs a loading, empty, error *and* offline state.",
  },
  {
    id: 'optimistic-ui',
    deck: 'mindset',
    subdeck: 'ux-real-world',
    front: "A tap triggers a 600 ms request. What does the user see?",
    options: [
      "Nothing until the response arrives",
      "A full-screen loader",
      "A confirmation alert",
      "Instant feedback: optimistic update, pressed state or haptic",
    ],
    answer: 3,
    back: "Instant feedback. Use **optimistic UI** (update first, roll back on failure), a pressed state, or a haptic. Perceived speed matters more than measured speed on a touch device.",
  },
  {
    id: 'secrets-storage',
    deck: 'mindset',
    subdeck: 'security',
    front: "Where do you store an auth token on iOS?",
    options: [
      "`UserDefaults`",
      "The Keychain",
      "A JSON file in Documents",
      "A global variable",
    ],
    answer: 1,
    back: "In the **Keychain** — encrypted and protected by the device passcode. Never in `UserDefaults` or a plain file; those are just plist/files in the app container and show up in backups.",
    lesson: 'sandbox',
  },
  {
    id: 'sandbox',
    deck: 'mindset',
    subdeck: 'security',
    front: "Can your app read another app's files?",
    options: [
      "Yes, any file",
      "Only if both apps are from the App Store",
      "No — each app is sandboxed; sharing is explicit",
      "Only photos",
    ],
    answer: 2,
    back: "**No.** Every app lives in its own **sandbox** container. Sharing goes through explicit channels: the share sheet, App Groups (your own apps), the Files app, or URL schemes.",
    lesson: 'sandbox',
  },
  {
    id: 'permissions',
    deck: 'mindset',
    subdeck: 'security',
    front: "When should you ask for notification or location permission?",
    options: [
      "On first launch, all at once",
      "In context, when the feature needs it",
      "Never — iOS grants them automatically",
      "After onboarding, in one batch",
    ],
    answer: 1,
    back: "**In context**, right when the feature needs it — not on first launch. Explain the value first. A denied prompt is hard to undo: the user has to dig into Settings.",
  },
  {
    id: 'every-size',
    deck: 'mindset',
    subdeck: 'ux-real-world',
    front: "Your layout looks perfect on your iPhone. What haven't you tested?",
    options: [
      "Nothing — all iPhones share one size",
      "Only dark mode",
      "Other sizes, iPad split view, big Dynamic Type, VoiceOver",
      "Only landscape",
    ],
    answer: 2,
    back: "Small iPhones, iPad **split view**, landscape, **Dynamic Type** at the largest sizes, dark mode, and VoiceOver. Mobile has no single viewport — design with adaptive stacks, not fixed sizes.",
    lesson: 'design',
  },
  {
    id: 'thumb-zone',
    deck: 'mindset',
    subdeck: 'ux-real-world',
    front: "Where do primary actions belong on a phone?",
    options: [
      "Top-left, like a website nav",
      "Bottom of the screen, within thumb reach",
      "Behind a hover menu",
      "Center of the screen, small",
    ],
    answer: 1,
    back: "In the **thumb zone** — bottom of the screen (tab bars, bottom toolbars, sheets). Tap targets at least **44×44 pt**. A hover state doesn't exist; design for fingers, not cursors.",
    lesson: 'design',
  },
  {
    id: 'battery',
    deck: 'mindset',
    subdeck: 'ux-real-world',
    front: "Why not just poll the server every 5 seconds?",
    options: [
      "Polling is free on iOS",
      "iOS blocks network calls",
      "It's fine if requests are small",
      "It drains battery and data — prefer push",
    ],
    answer: 3,
    back: "**Battery and data.** Radio wake-ups are expensive. Prefer push notifications, refresh on foreground, and batch requests. iOS throttles background work, so don't rely on it running on a timer.",
  },
  {
    id: 'deep-links',
    deck: 'mindset',
    subdeck: 'ux-real-world',
    front: "How many ways can a user enter your app?",
    options: [
      "Only from the home screen icon",
      "Two ways: launch and resume",
      "Many — notifications, links, widgets, Spotlight",
      "Only via the App Store",
    ],
    answer: 2,
    back: "Lots: cold launch, a **push notification**, a **deep / universal link**, a widget, Spotlight, a share sheet. Any screen can be the first screen — make each one able to load its own data.",
    lesson: 'navigation',
  },
  {
    id: 'crash-metrics',
    deck: 'mindset',
    subdeck: 'runtime-shipping',
    front: "How do you know your app crashed on a user's phone?",
    options: [
      "The browser console",
      "Users email you",
      "Crash reports in Xcode Organizer, plus your own instrumentation",
      "There's no way to know",
    ],
    answer: 2,
    back: "You don't, unless you instrument it. Watch **Xcode Organizer** (crashes, hangs, energy) and add analytics. There's no browser console in the field — logs and crash reports are your eyes.",
    lesson: 'tooling',
  },
]
