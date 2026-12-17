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
          body: 'Each lesson pairs **Swift** with the **TypeScript/React** you already know — with a **Go** version a click away on the language lessons — then ends with a quick check and an exercise to run in Xcode. Progress is saved in your browser.',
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
          go: `const name = "Json"  // compile-time constants only
count := 0           // short declaration, mutable
count++

var ids []int        // explicit type
scores := map[string]int{"a": 1}
unique := map[string]struct{}{"x": {}, "y": {}} // no Set type

// Formatted printing
fmt.Printf("Hello, %s! Count: %d\\n", name, count)`,
          goNote: 'Go\'s `const` only works for compile-time values (numbers, strings), so most Go variables are mutable — there\'s no runtime `let`. `:=` declares and infers the type. Like Swift, Go has **no implicit numeric conversion**: `float64(apples) * price`.',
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
          go: `// Slice literal
fruits := []string{"apple", "banana", "pear"}
fruits = append(fruits, "kiwi")
first := fruits[0]       // "apple"
n := len(fruits)         // 4

// Map literal
prices := map[string]int{"apple": 1, "banana": 2}
p, ok := prices["apple"] // 1, true — "comma ok" tells
                         // you whether the key existed
missing := prices["fig"] // 0 — the zero value, not nil
prices["kiwi"] = 3
delete(prices, "banana")`,
          goNote: 'A missing map key gives you the type\'s **zero value** (`0`, `""`), not nil. The two-value `v, ok := m[k]` form is Go\'s answer to Swift\'s optional lookup.',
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
            'Create a Playground. Declare a `let name` constant with your name and a `var counter` set to `0`.',
            'Make an array `projects` of 3 project names and a dictionary `priorities` that maps each one to a priority `Int` from 1 to 5.',
            'Make a `let summary` string that includes `name`, using string interpolation, and print it.',
            'Try multiplying an `Int` by a `Double` and read the compiler error.',
          ],
          tests: String.raw`do {
    assert(!name.isEmpty, "name is empty")
    assert(projects.count == 3, "projects needs exactly 3 names")
    assert(Set(projects).count == 3, "project names should be different")
    for project in projects {
        assert(priorities[project] != nil, "priorities is missing \(project)")
    }
    assert(summary.contains(name), "summary should include name")

    let counterBefore = counter
    counter += 1   // won't compile if counter is a let
    assert(counter == counterBefore + 1)

    print("✅ Playground warm-up passed")
}`,
        },
      ],
    },
    {
      id: 'control-flow',
      title: 'Control flow',
      summary: '`if`, loops, ranges and the ternary — familiar, with a few stricter rules.',
      minutes: 6,
      blocks: [
        {
          kind: 'compare',
          swift: `let score = 82

// No parentheses needed; braces always required
if score >= 90 {
    print("A")
} else if score >= 80 && score < 90 {
    print("B")
} else {
    print("Keep going")
}

// Ternary
let label = score >= 50 ? "pass" : "fail"

// for-in over an array
let fruits = ["apple", "banana", "pear"]
for fruit in fruits {
    print(fruit)
}

// Ranges: 1...3 includes 3, 0..<3 stops before 3
for i in 1...3 { print(i) }          // 1 2 3
for i in 0..<fruits.count { print(fruits[i]) }

// Dictionaries loop as (key, value) pairs
let prices = ["apple": 1, "banana": 2]
for (name, price) in prices {
    print("\\(name) costs \\(price)")
}

var n = 3
while n > 0 { n -= 1 }`,
          ts: `const score = 82

if (score >= 90) {
  console.log("A")
} else if (score >= 80 && score < 90) {
  console.log("B")
} else {
  console.log("Keep going")
}

const label = score >= 50 ? "pass" : "fail"

const fruits = ["apple", "banana", "pear"]
for (const fruit of fruits) {
  console.log(fruit)
}

for (let i = 1; i <= 3; i++) console.log(i)
for (let i = 0; i < fruits.length; i++) console.log(fruits[i])

const prices = { apple: 1, banana: 2 }
for (const [name, price] of Object.entries(prices)) {
  console.log(\`\${name} costs \${price}\`)
}

let n = 3
while (n > 0) { n -= 1 }`,
          tsLang: 'typescript',
          go: `score := 82

// No parentheses; braces always required
if score >= 90 {
    fmt.Println("A")
} else if score >= 80 && score < 90 {
    fmt.Println("B")
} else {
    fmt.Println("Keep going")
}

// No ternary operator in Go
label := "fail"
if score >= 50 {
    label = "pass"
}

fruits := []string{"apple", "banana", "pear"}
for _, fruit := range fruits {
    fmt.Println(fruit)
}

// Go 1.22+: range over an int (0, 1, 2)
for i := range 3 {
    fmt.Println(i + 1) // 1 2 3
}
for i := 0; i < len(fruits); i++ {
    fmt.Println(fruits[i])
}

prices := map[string]int{"apple": 1, "banana": 2}
for name, price := range prices {
    fmt.Printf("%s costs %d\\n", name, price)
}

// 'for' is Go's only loop — this is a while
n := 3
for n > 0 {
    n--
}`,
          goNote: 'Go sits close to Swift here: no parentheses, mandatory braces, and **no truthiness** (conditions must be `bool`). The differences: no ternary, and `for` is the only loop keyword.',
          note: 'There is no C-style `for (;;)` loop and no `++` / `--` in Swift — use ranges and `+= 1`.',
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'No truthiness',
          body: 'An `if` condition must be a real `Bool`. `if count { }` or `if name { }` won\'t compile — write `count > 0` or `!name.isEmpty`. Handling "maybe missing" values is what the Optionals lesson is for.',
        },
        {
          kind: 'text',
          body: 'Operators you\'ll use: `==` `!=` `<` `>` `<=` `>=`, `&&` `||` `!`, and `%` for remainder (`7 % 2 == 1`). Use `==` to compare strings and numbers — Swift\'s `===` is only for checking whether two class references are the same object.',
        },
        {
          kind: 'quiz',
          id: 'control-1',
          question: 'How many times does `for i in 0..<3 { }` run?',
          options: ['2', '3', '4', 'It doesn\'t compile'],
          answer: 1,
          explain: '`..<` is a half-open range: 0, 1, 2. The closed range `0...3` would include 3 and run 4 times.',
        },
        {
          kind: 'exercise',
          title: 'Loops warm-up',
          steps: [
            'Loop over `1...15` and append to a `var fizzBuzz: [String]`: "Fizz" for multiples of 3, "Buzz" for multiples of 5, "FizzBuzz" for both, otherwise the number as a string (use `%`).',
            'Reuse `priorities` from the last lesson and collect the projects with priority above 2 into a `var urgent: [String]`.',
            'Set `let status` with a ternary: "calm" if `urgent` is empty, otherwise "busy". Then try `if 1 { }`, read the compiler error and delete the line.',
          ],
          tests: String.raw`do {
    let expectedFizzBuzz = ["1", "2", "Fizz", "4", "Buzz", "Fizz", "7", "8",
                            "Fizz", "Buzz", "11", "Fizz", "13", "14", "FizzBuzz"]
    assert(fizzBuzz == expectedFizzBuzz, "got \(fizzBuzz)")

    let expectedUrgent = priorities.filter { $0.value > 2 }.map { $0.key }.sorted()
    assert(urgent.sorted() == expectedUrgent, "urgent should be \(expectedUrgent)")

    assert(status == (expectedUrgent.isEmpty ? "calm" : "busy"), "wrong status")

    print("✅ Loops warm-up passed")
}`,
        },
      ],
    },
    {
      id: 'functions',
      title: 'Functions',
      summary: 'Argument labels, return types and default values.',
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: 'Swift functions have **argument labels** — call sites read like sentences. Each parameter has an external label and an internal name; `_` drops the label.',
        },
        {
          kind: 'compare',
          swift: `// No return value
func move(_ item: String, from source: Int, to destination: Int) {
    print("\\(item): \\(source) → \\(destination)")
}
move("Card", from: 1, to: 3)

// Return type goes after ->
func add(_ a: Int, _ b: Int) -> Int {
    return a + b
}
let sum = add(2, 3)           // 5

// One name = label and parameter name
func area(width: Double, height: Double) -> Double {
    width * height             // single expression: implicit return
}
area(width: 2, height: 3)

// Default values
func greet(_ name: String, excited: Bool = false) -> String {
    excited ? "Hi \\(name)!" : "Hi \\(name)."
}
greet("Ada")
greet("Ada", excited: true)`,
          ts: `function move(item: string, opts: { from: number; to: number }) {
  console.log(\`\${item}: \${opts.from} → \${opts.to}\`)
}
move("Card", { from: 1, to: 3 })

function add(a: number, b: number): number {
  return a + b
}
const sum = add(2, 3)

function area(opts: { width: number; height: number }) {
  return opts.width * opts.height
}
area({ width: 2, height: 3 })

function greet(name: string, excited = false): string {
  return excited ? \`Hi \${name}!\` : \`Hi \${name}.\`
}
greet("Ada")
greet("Ada", true)`,
          tsLang: 'typescript',
          go: `// No argument labels — arguments are positional
func move(item string, from, to int) {
    fmt.Printf("%s: %d → %d\\n", item, from, to)
}
move("Card", 1, 3)

// Return type goes after the parameters
func add(a, b int) int {
    return a + b
}
sum := add(2, 3) // 5

func area(width, height float64) float64 {
    return width * height // return is always explicit
}
area(2, 3)

// No default values — pass everything,
// or use an options struct
func greet(name string, excited bool) string {
    if excited {
        return "Hi " + name + "!"
    }
    return "Hi " + name + "."
}
greet("Ada", false)
greet("Ada", true)

// Go's signature feature: multiple return values
func divmod(a, b int) (int, int) {
    return a / b, a % b
}
q, r := divmod(7, 2) // 3, 1`,
          goNote: 'Go has neither argument labels nor default parameter values. In exchange, functions can return **multiple values** — which is how Go returns errors (see Error handling).',
          note: 'Labels are part of the function\'s name: `move(_:from:to:)`. You can\'t reorder or omit them.',
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'return exits early',
          body: '`return` leaves the function immediately, even from deep inside an `if`. The next lesson leans on this with `guard`, which only works inside a function (or another scope it can exit).',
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
          title: 'Write some functions',
          steps: [
            'Write `func schedule(_ title: String, on day: String, at hour: Int) -> String` that returns a sentence containing all three values. Call it and print the result.',
            'Write `func isWeekend(_ day: String) -> Bool` that is true for "Saturday" and "Sunday", and use it in an `if`.',
            'Give `hour` a default of 9 and call `schedule` both with and without it.',
          ],
          tests: String.raw`do {
    let custom = schedule("Standup", on: "Monday", at: 14)
    assert(custom.contains("Standup"), "sentence is missing the title")
    assert(custom.contains("Monday"), "sentence is missing the day")
    assert(custom.contains("14"), "sentence is missing the hour")

    let defaulted = schedule("Review", on: "Friday")
    assert(defaulted.contains("9"), "hour should default to 9")

    assert(isWeekend("Saturday"))
    assert(isWeekend("Sunday"))
    assert(!isWeekend("Monday"))
    assert(!isWeekend("Friday"))

    print("✅ Write some functions passed")
}`,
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

// 4. optional chaining — .first is nil for an empty array
let tags = ["swift", "ios"]
let first = tags.first?.uppercased()   // String?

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
const tags = ["swift", "ios"]
const first = tags[0]?.toUpperCase()

// 5. non-null assertion — lies to compiler
const risky = nickname!`,
          tsLang: 'typescript',
          go: `// No optional type: a pointer can be nil
var nickname *string = nil

// 1. nil check
if nickname != nil {
    fmt.Println("Hi " + *nickname)
}

// 2. early return (very idiomatic)
func greet(nickname *string) {
    if nickname == nil {
        return
    }
    fmt.Println(strings.ToUpper(*nickname))
}

// 3. default value — no ?? operator
display := "Anonymous"
if nickname != nil {
    display = *nickname
}

// 4. no optional chaining — check first
tags := []string{"swift", "ios"}
first := ""
if len(tags) > 0 {
    first = strings.ToUpper(tags[0])
}

// 5. dereferencing nil — panics at runtime
risky := *nickname`,
          goNote: 'Go has no optionals, and the compiler **won\'t force** a nil check — dereferencing a nil pointer panics, just like Swift\'s `!`. Many Go APIs avoid nil entirely by returning zero values (`""`, `0`) or a `value, ok` pair.',
          note: 'Big difference: TS `!` just silences the compiler. Swift `!` actually **crashes** your app at runtime if the value is nil.',
        },
        {
          kind: 'text',
          body: 'Lots of APIs hand you optionals because they can fail or come up empty: `Int("42")` is `Int?` (the text might not be a number), `array.first` is `Element?`, and dictionary lookups are `Value?`.',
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
            'Write `func findUser(id: Int) -> String?` returning "Ada" for id 1 and nil otherwise.',
            'Call it and print the result using `if let`.',
            'Write `func displayName(id: Int) -> String` that uses `??` to fall back to "Anonymous".',
            'Write `func welcome(id: Int) -> String` that uses `guard let`: return "Welcome, Ada" for a known user and "Unknown user" otherwise.',
            'Write `func parseCount(_ text: String) -> Int` that unwraps `Int(text)` safely and returns `0` when the text is not a number.',
          ],
          starter: `func findUser(id: Int) -> String? {
    id == 1 ? "Ada" : nil
}`,
          tests: String.raw`do {
    assert(findUser(id: 1) == "Ada")
    assert(findUser(id: 2) == nil)

    assert(displayName(id: 1) == "Ada")
    assert(displayName(id: 99) == "Anonymous")

    assert(welcome(id: 1) == "Welcome, Ada")
    assert(welcome(id: 99) == "Unknown user")

    assert(parseCount("42") == 42)
    assert(parseCount("forty-two") == 0)
    assert(parseCount("") == 0)

    print("✅ Unwrap four ways passed")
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

class Counter {
    var value: Int
    init(value: Int = 0) {   // classes write their own init
        self.value = value
    }
}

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

    // computed property — no storage, recalculated on access
    var greeting: String { "Hi, \\(name)" }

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
const greeting = (u: User) => \`Hi, \${u.name}\`

// Immutable-update style you'd use in React
const u: User = { id: 1, name: "Ada" }
const renamed = { ...u, name: "Grace" }`,
          tsLang: 'typescript',
          go: `type User struct {
    ID   int    // no 'let' fields — all mutable
    Name string
}

// Computed property → a method
func (u User) Greeting() string {
    return "Hi, " + u.Name
}

// Pointer receiver ≈ Swift's 'mutating'
func (u *User) Rename(newName string) {
    u.Name = newName
}

// Struct literal — no initializer needed
u := User{ID: 1, Name: "Ada"}
u.Rename("Grace")

// Structs are values: assignment copies
v := u
v.Name = "Linus" // u.Name is still "Grace"`,
          goNote: 'Go structs are **value types** like Swift\'s, and a pointer receiver (`*User`) plays the role of `mutating`. What Go lacks is per-field immutability. Capitalized names (`Name`, `Rename`) are exported, i.e. public.',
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
            'Write `struct Todo { var title: String; var done: Bool }` and a `class TodoRef` with the same fields (it needs an `init(title:done:)`, like `Counter` above).',
            'Copy an instance of each into a second variable, mutate the copy, and print both originals.',
            'Add a `mutating func toggle()` to `Todo` that flips `done`. Try calling it on a `let` instance, read the error and delete the line.',
          ],
          tests: String.raw`do {
    let original = Todo(title: "Ship", done: false)
    var copy = original
    copy.title = "Changed"
    assert(original.title == "Ship", "a struct copy must not affect the original")

    let ref = TodoRef(title: "Ship", done: false)
    let alias = ref
    alias.title = "Changed"
    assert(ref.title == "Changed", "class variables should share one instance")

    var toggled = Todo(title: "Test", done: false)
    toggled.toggle()
    assert(toggled.done, "toggle() should flip done to true")
    toggled.toggle()
    assert(!toggled.done, "toggle() should flip done back")

    print("✅ See the difference passed")
}`,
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
    case failed(String)
}

func describe(_ state: LoadState) -> String {
    switch state {
    case .idle, .loading:
        return "Waiting…"
    case .loaded(let items):
        return "\\(items.count) items"
    case .failed(let message):
        return "Error: \\(message)"
    }   // must be exhaustive — no default needed
}`,
          ts: `type LoadState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "loaded"; items: string[] }
  | { kind: "failed"; message: string }

function describe(state: LoadState): string {
  switch (state.kind) {
    case "idle":
    case "loading":
      return "Waiting…"
    case "loaded":
      return \`\${state.items.length} items\`
    case "failed":
      return \`Error: \${state.message}\`
  }
}`,
          tsLang: 'typescript',
          go: `// No enums with payloads — model it as an
// interface plus one struct per case
type LoadState interface{ isLoadState() }

type Idle struct{}
type Loading struct{}
type Loaded struct{ Items []string }
type Failed struct{ Message string }

func (Idle) isLoadState()    {}
func (Loading) isLoadState() {}
func (Loaded) isLoadState()  {}
func (Failed) isLoadState()  {}

func describe(state LoadState) string {
    switch s := state.(type) {
    case Idle, Loading:
        return "Waiting…"
    case Loaded:
        return fmt.Sprintf("%d items", len(s.Items))
    case Failed:
        return "Error: " + s.Message
    }
    return "" // not checked for exhaustiveness
}`,
          goNote: 'Go\'s `switch` doesn\'t fall through either, but Go has **no sum types**: a type switch isn\'t checked for exhaustiveness, so a forgotten case still compiles. Simple payload-free enums are written as `const` + `iota`.',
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

for p in Priority.allCases {     // CaseIterable gives you allCases
    print(p.label)               // Low, Medium, High
}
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
            'Write `func message(for state: ScreenState) -> String` with a `switch` that returns a different message for each case. Include the item count for `loaded` and the error text for `failed`.',
            'Add a new case and watch the compiler flag the switch.',
          ],
          tests: String.raw`do {
    let messages = [
        message(for: .idle),
        message(for: .loading),
        message(for: .loaded(["a", "b", "c"])),
        message(for: .empty),
        message(for: .failed("Timed out")),
    ]
    assert(messages.allSatisfy { !$0.isEmpty }, "every case needs a message")
    assert(Set(messages).count == messages.count, "each case needs its own message")
    assert(messages[2].contains("3"), "loaded should show the item count")
    assert(messages[4].contains("Timed out"), "failed should show the error text")

    print("✅ Model a screen's state passed")
}`,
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

func load() throws -> String {
    throw APIError.badStatus(500)
}

do {
    let data = try load()
} catch APIError.badStatus(let code) {
    print("Server said \\(code)")
} catch {
    print("Other: \\(error)")   // implicit 'error'
}

let maybe = try? load()   // String? — nil on error
let sure  = try! load()   // crash on error`,
          ts: `class APIError extends Error {
  constructor(public status: number) { super() }
}

function load(): string {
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
          go: `type APIError struct{ Status int }

func (e *APIError) Error() string {
    return fmt.Sprintf("bad status %d", e.Status)
}

var ErrEmptyBody = errors.New("empty body")

// Errors are ordinary return values
func load() (string, error) {
    return "", &APIError{Status: 500}
}

data, err := load()
var apiErr *APIError
if errors.As(err, &apiErr) {
    fmt.Println("Server said", apiErr.Status)
} else if err != nil {
    fmt.Println("Other:", err)
}

// No try?/try! — but you CAN discard
// the error with _, which is how bugs slip in
maybe, _ := load()`,
          goNote: 'Go has no exceptions: an error is the last return value, and `if err != nil` is Go\'s `catch`. Like Swift\'s `try`, that keeps failures visible at the call site — but Go lets you ignore one with `_`.',
          note: 'In Swift, a throwing call **must** be marked with `try`, so errors are visible at every call site. TS lets you forget.',
        },
        {
          kind: 'text',
          body: '`enum APIError: Error` uses the same colon syntax as `enum Priority: Int` — here it marks the enum as something you can `throw`. (`Error` is a *protocol*; the next lesson explains those properly.)',
        },
        {
          kind: 'quiz',
          id: 'errors-1',
          question: 'What type does `try? load()` produce if `load()` returns `String`?',
          options: ['String', 'String?', 'Result<String, Error>', 'Error?'],
          answer: 1,
          explain: '`try?` converts a thrown error into nil, so the result becomes optional.',
        },
        {
          kind: 'exercise',
          title: 'Throw and catch',
          steps: [
            'Define `enum ValidationError: Error` with two cases: `empty` and `missingAt(String)`, which carries the rejected input.',
            'Write `func validate(email: String) throws` that throws `.empty` for an empty string and `.missingAt` when there is no "@" (`email.isEmpty`, `email.contains("@")`).',
            'Call it three ways: `do/catch`, `try?`, and see what `try!` does on bad input. Delete the `try!` line before running the tests.',
          ],
          tests: String.raw`do {
    do {
        try validate(email: "ada@example.com")
    } catch {
        assertionFailure("a valid email threw \(error)")
    }

    do {
        try validate(email: "")
        assertionFailure("an empty email should throw")
    } catch ValidationError.empty {
        // expected
    } catch {
        assertionFailure("wrong error for empty email: \(error)")
    }

    do {
        try validate(email: "ada.example.com")
        assertionFailure("an email without @ should throw")
    } catch ValidationError.missingAt(let input) {
        assert(input == "ada.example.com", "the error should carry the input")
    } catch {
        assertionFailure("wrong error for missing @: \(error)")
    }

    assert((try? validate(email: "")) == nil)

    print("✅ Throw and catch passed")
}`,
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
          go: `type Describable interface {
    Summary() string
}

type Project struct{ Name string }

// Conforms implicitly — no "implements" needed
func (p Project) Summary() string {
    return "Project " + p.Name
}

// You can only add methods to your own types,
// so no 'extension Int'. Define a named type:
type MyInt int

func (n MyInt) IsEven() bool { return n%2 == 0 }

MyInt(4).IsEven() // true

// No default implementations — write a
// function that accepts the interface
func Log(d Describable) { fmt.Println(d.Summary()) }`,
          goNote: 'Go interfaces are satisfied **implicitly**: any type with the right methods conforms. Swift makes you declare conformance (`: Describable`), but gives you extensions and default implementations, which Go doesn\'t have.',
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
            'In a Playground, paste the starter JSON.',
            'Define `struct Author: Codable` with `id` and `fullName`.',
            'Write `func decodeAuthors(_ data: Data) throws -> [Author]` using `.convertFromSnakeCase`. Call it on `json` with `try` inside `do/catch`.',
            'Write an `extension` on `Author` with a computed `displayName` that includes the full name.',
          ],
          starter: `let json = """
[{"id": 1, "full_name": "Ada Lovelace"}, {"id": 2, "full_name": "Grace Hopper"}]
""".data(using: .utf8)!`,
          tests: String.raw`import Foundation

do {
    let sample = Data(#"[{"id": 7, "full_name": "Alan Turing"}]"#.utf8)

    do {
        let authors = try decodeAuthors(sample)
        assert(authors.count == 1)
        assert(authors[0].id == 7)
        assert(authors[0].fullName == "Alan Turing")
        assert(authors[0].displayName.contains("Alan Turing"))
    } catch {
        assertionFailure("decoding failed: \(error)")
    }

    assert((try? decodeAuthors(Data("not json".utf8))) == nil, "bad JSON should throw")

    print("✅ Decode some JSON passed")
}`,
        },
      ],
    },
    {
      id: 'functions-closures',
      title: 'Closures',
      summary: 'Functions as values, trailing closures, and why SwiftUI looks the way it does.',
      minutes: 7,
      blocks: [
        {
          kind: 'text',
          body: 'A **closure** is an inline function — Swift\'s arrow function. Function types are written `(Input) -> Output`, so a parameter that takes a callback looks like `completion: (Bool) -> Void`.',
        },
        {
          kind: 'compare',
          swift: `struct Person { let name: String; let age: Int }
let people = [Person(name: "Ada", age: 36),
              Person(name: "Grace", age: 85)]
let numbers = [1, 2, 3, 4]

let doubled = numbers.map { $0 * 2 }
let evens = numbers.filter { n in n % 2 == 0 }
let total = numbers.reduce(0, +)
let names = people.map(\\.name)        // key path
let oldest = people.sorted(by: { $0.age > $1.age })
let byName = people.sorted { $0.name < $1.name }`,
          ts: `type Person = { name: string; age: number }
const people: Person[] = [{ name: "Ada", age: 36 },
                          { name: "Grace", age: 85 }]
const numbers = [1, 2, 3, 4]

const doubled = numbers.map(n => n * 2)
const evens = numbers.filter(n => n % 2 === 0)
const total = numbers.reduce((a, b) => a + b, 0)
const names = people.map(p => p.name)
const oldest = [...people].sort((a, b) => b.age - a.age)
const byName = [...people].sort((a, b) =>
  a.name.localeCompare(b.name))`,
          tsLang: 'typescript',
          go: `type Person struct {
    Name string
    Age  int
}
people := []Person{{"Ada", 36}, {"Grace", 85}}
numbers := []int{1, 2, 3, 4}

// No map/filter/reduce in the standard
// library — plain loops are idiomatic
var doubled, evens []int
total := 0
for _, n := range numbers {
    doubled = append(doubled, n*2)
    if n%2 == 0 {
        evens = append(evens, n)
    }
    total += n
}
var names []string
for _, p := range people {
    names = append(names, p.Name)
}

// slices.SortFunc sorts IN PLACE, so copy first
oldest := slices.Clone(people)
slices.SortFunc(oldest, func(a, b Person) int {
    return b.Age - a.Age
})
byName := slices.Clone(people)
slices.SortFunc(byName, func(a, b Person) int {
    return strings.Compare(a.Name, b.Name)
})`,
          goNote: 'Go closures are `func(...) {...}` literals with no shorthand like `$0`. With no built-in `map`/`filter`/`reduce`, loops are the norm — Swift\'s one-liners are much closer to TypeScript here.',
          note: '`$0`, `$1` are shorthand argument names. `\\.name` is a **key path**, shorthand for `{ $0.name }`. `sorted` returns a new array (Arrays are values, remember).',
        },
        {
          kind: 'compare',
          swift: `// A function that takes a closure parameter
func loadSettings(completion: (Bool) -> Void) {
    let ok = true
    completion(ok)
}

// Full syntax
loadSettings(completion: { ok in print(ok) })

// Trailing closure: last closure arg goes outside ()
loadSettings { ok in
    print(ok ? "Loaded" : "Failed")
}`,
          ts: `function loadSettings(completion: (ok: boolean) => void) {
  const ok = true
  completion(ok)
}

loadSettings((ok) => console.log(ok))

// TS has no trailing-closure syntax
loadSettings((ok) => {
  console.log(ok ? "Loaded" : "Failed")
})`,
          tsLang: 'typescript',
          go: `// A function that takes a func parameter
func loadSettings(completion func(ok bool)) {
    ok := true
    completion(ok)
}

loadSettings(func(ok bool) { fmt.Println(ok) })

// No trailing-closure syntax — the func
// literal always goes inside ( )
loadSettings(func(ok bool) {
    if ok {
        fmt.Println("Loaded")
    } else {
        fmt.Println("Failed")
    }
})`,
          goNote: 'Completion callbacks are rare in Go: a function usually just **returns** its result and an error, and the caller runs it in a goroutine if it shouldn\'t block.',
          note: 'Trailing closures are why SwiftUI reads like a DSL: `Button("Save") { save() }` is just a function call whose last argument is a closure.',
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Closures capture references',
          body: 'Inside a **class**, a stored closure that references `self` can create a retain cycle (memory leak). You\'ll see `[weak self]` in UIKit code. SwiftUI views are structs, so you rarely need it there.',
        },
        {
          kind: 'quiz',
          id: 'closures-2',
          question: 'What does `[3, 1, 2].sorted { $0 > $1 }` return?',
          options: ['[1, 2, 3]', '[3, 2, 1]', '[3, 1, 2]', 'A compile error'],
          answer: 1,
          explain: '`$0 > $1` means "the larger one goes first", so the result is descending. It\'s a trailing closure passed to `sorted(by:)`.',
        },
        {
          kind: 'exercise',
          title: 'Higher-order functions',
          steps: [
            'Make an array of 4–5 `Todo` structs (`title`, `done`, from the Structs lesson) with a mix of `done` values.',
            'Write `func openTitles(_ todos: [Todo]) -> [String]` that uses `filter`, `map` and `sorted` to return the titles of the open todos alphabetically.',
            'Write `func runJob(completion: (Bool) -> Void)` and call it with a trailing closure that prints the result.',
          ],
          tests: String.raw`do {
    let input = [
        Todo(title: "Write demo", done: false),
        Todo(title: "Buy iPad stand", done: true),
        Todo(title: "Ask boss", done: false),
        Todo(title: "Learn closures", done: false),
    ]
    assert(openTitles(input) == ["Ask boss", "Learn closures", "Write demo"])
    assert(openTitles([]) == [])

    var calls = 0
    runJob { _ in calls += 1 }
    assert(calls == 1, "runJob should call completion exactly once")

    print("✅ Higher-order functions passed")
}`,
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
          go: `func fetchUser(ctx context.Context, id int) (User, error) {
    url := fmt.Sprintf("https://api.example.com/users/%d", id)
    req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
    if err != nil {
        return User{}, err
    }
    res, err := http.DefaultClient.Do(req)
    if err != nil {
        return User{}, err
    }
    defer res.Body.Close()
    var u User
    err = json.NewDecoder(res.Body).Decode(&u)
    return u, err
}

// Parallel: goroutines + errgroup
g, ctx := errgroup.WithContext(ctx)
users := make([]User, 2)
for i, id := range []int{1, 2} {
    g.Go(func() (err error) {
        users[i], err = fetchUser(ctx, id)
        return err
    })
}
err := g.Wait()

// Start background work from sync code
go func() {
    user, err := fetchUser(context.Background(), 1)
    // ...
}()`,
          goNote: 'Go has no `async`/`await`: any call can run concurrently with `go`, and a blocking call only blocks its own goroutine. There\'s no compile-time data-race checking like Swift\'s actors — you rely on channels, mutexes and `go test -race`.',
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
            'Define `struct Repo: Codable` with `id` and `name`.',
            'Write `func fetchRepos(user: String) async throws -> [Repo]` that fetches `https://api.github.com/users/<user>/repos` and decodes it.',
            'Call it inside `Task { }` in a Playground and print the repo names.',
            'Write `func fetchBoth(_ first: String, _ second: String) async throws -> [[Repo]]` that uses `async let` to fetch two users in parallel.',
          ],
          tests: String.raw`// Calls the real GitHub API (limited to 60 requests an hour without a token).
// Wait for the ✅ or ❌ line: the requests finish after the rest has run.
do {
    Task {
        do {
            let repos = try await fetchRepos(user: "apple")
            assert(!repos.isEmpty, "apple should have public repos")
            assert(repos.allSatisfy { !$0.name.isEmpty })

            let both = try await fetchBoth("apple", "swiftlang")
            assert(both.count == 2)
            assert(both[0].map(\.id) == repos.map(\.id), "results are in the wrong order")
            assert(!both[1].isEmpty)

            print("✅ Fetch real data passed")
        } catch {
            print("❌ Request or decoding failed: \(error)")
        }
    }
}`,
        },
      ],
    },
  ],
}
