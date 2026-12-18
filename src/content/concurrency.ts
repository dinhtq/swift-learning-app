import type { Module } from './types'

export const concurrencyModule: Module = {
  id: 'concurrency',
  title: 'Concurrency',
  blurb: 'JavaScript has one thread and an event loop. Swift has many threads and a compiler that polices them. Learn the model, then the tools.',
  lessons: [
    {
      id: 'concurrency-models',
      title: 'Two models: event loop vs thread pool',
      summary: 'Why the same async/await syntax means different things in JavaScript and Swift.',
      minutes: 7,
      blocks: [
        {
          kind: 'text',
          body: "JavaScript and Swift both give you `async`/`await`, so the code *looks* alike. Underneath they answer different questions. JavaScript asks: how do I stay responsive while I wait? Swift asks that too, and also: how do I use every core **without corrupting memory**?",
        },
        {
          kind: 'table',
          headers: ['', 'JavaScript', 'Swift'],
          rows: [
            ['Threads running your code', 'One (the event loop)', 'Many (a cooperative thread pool)'],
            ['What `await` does', 'Yields to the event loop, resumes later on the same thread', 'Suspends the function; it may resume on a different thread'],
            ['Parallelism', 'Opt-in: Web Workers / worker threads, nothing shared by default', 'Default: tasks run on many cores at once'],
            ['Data races', 'Cannot happen in ordinary code', 'Possible, so the compiler checks for them'],
            ['Protecting shared state', 'Not needed on one thread; copy messages between workers', '`actor`, `@MainActor`, `Sendable`'],
            ['Unit of work', '`Promise`', '`Task`'],
            ['Lifetime of work', 'Unstructured: a promise can outlive the code that made it', 'Structured by default: child tasks live inside a scope'],
            ['Cancellation', 'Opt-in with `AbortSignal`', 'Built in, cooperative, flows down the task tree'],
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Concurrency vs parallelism',
          body: 'Concurrency is many things in progress. Parallelism is many things running at the same instant. JavaScript gives you the first by default and the second only with workers. Swift gives you both, which is why it needs more rules.',
        },
        {
          kind: 'compare',
          swift: `func countInParallel() async -> Int {
    var count = 0
    await withTaskGroup(of: Void.self) { group in
        for _ in 0..<1000 {
            group.addTask {
                count += 1   // ❌ Mutation of captured var 'count'
                             //    in concurrently-executing code
            }
        }
    }
    return count
}`,
          ts: `async function countInParallel(): Promise<number> {
  let count = 0
  await Promise.all(
    Array.from({ length: 1000 }, async () => {
      count += 1   // fine: only one callback runs at a time
    }),
  )
  return count     // always 1000
}`,
          tsLang: 'typescript',
          go: `func countInParallel() int {
    count := 0
    var wg sync.WaitGroup
    for i := 0; i < 1000; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            count++ // data race: compiles, sometimes returns less than 1000
        }()
    }
    wg.Wait()
    return count
}`,
          goNote: 'Three languages, three answers: JavaScript cannot race, Go compiles the race and relies on `go test -race` to find it, and Swift refuses to compile it.',
          note: 'The same idea, three outcomes. Swift stops you at compile time; the rest of this module is how to write the version it accepts.',
        },
        {
          kind: 'text',
          body: 'The four strategies you will meet, in order:',
        },
        {
          kind: 'list',
          ordered: true,
          items: [
            '**`async`/`await` and `Task`**: start work and wait for it.',
            '**Structured concurrency**: `async let` and task groups tie child work to a scope, so cancellation and errors flow for free.',
            '**Isolation**: actors and `@MainActor` let only one task touch a piece of state at a time.',
            '**`Sendable`**: the compiler decides which values may cross between concurrency domains.',
          ],
        },
        {
          kind: 'quiz',
          id: 'concurrency-models-1',
          question: 'Two JavaScript async functions are both awaiting a `fetch`. Both responses arrive. Can their continuations run at the same instant?',
          options: [
            'Yes, on separate threads',
            'No, the event loop runs one continuation at a time',
            'Only if you used `Promise.all`',
            'Only in the browser, not in Node',
          ],
          answer: 1,
          explain: 'Everything on the main JS thread is queued on the event loop and runs to completion one piece at a time. That is why plain JS code has no data races, and why Swift, which really does run tasks in parallel, needs extra rules.',
        },
        {
          kind: 'quiz',
          id: 'concurrency-models-2',
          question: 'Which statement about `await` in Swift is true?',
          options: [
            'Code after an `await` always resumes on the thread it started on',
            'Code after an `await` may resume on a different thread unless an actor pins it',
            '`await` blocks the thread until the result is ready',
            '`await` makes the called function run on the main thread',
          ],
          answer: 1,
          explain: '`await` suspends the function and frees its thread for other work. When the result is ready the function resumes wherever the runtime schedules it, unless it is isolated to an actor such as `@MainActor`, which brings it back to that actor.',
        },
      ],
    },
    {
      id: 'concurrency',
      title: 'async/await & Task',
      summary: 'Suspending functions, Task, async let, and when work actually starts.',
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
          body: "One difference catches everyone out. In JavaScript, calling an async function starts it immediately and hands you a promise. In Swift, calling an async function **runs it as part of your current task**, and you must write `await`. Leave it off and the compiler rejects the line. New concurrency only appears when you ask for it with `async let`, `Task { }` or a task group.",
        },
        {
          kind: 'table',
          headers: ['You write', 'What happens', 'JS cousin'],
          rows: [
            ['`let u = try await fetchUser(id: 1)`', 'Runs inside the current task; the function suspends until it finishes', '`await fetchUser(1)`'],
            ['`async let u = fetchUser(id: 1)`', 'Starts a **child task** now; you `await u` later', 'Start a promise, `await` it later'],
            ['`Task { ... }`', 'Starts a new top-level task from sync code; inherits the actor and priority', '`void (async () => { ... })()`'],
            ['`Task.detached { ... }`', 'Like `Task`, but inherits nothing, not even the actor', 'Closest: hand work to a Worker'],
          ],
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Every await is a point where state can change',
          body: "While your function is suspended, other tasks run. Anything you checked before an `await` may be different after it. This is true in JavaScript too, but in Swift the \"other tasks\" may be running at the same moment on another core.",
        },
        {
          kind: 'quiz',
          id: 'concurrency-2',
          question: 'Inside an `async` function you write `let user = fetchUser(id: 1)` with no `await`. What happens?',
          options: [
            'It starts the request in the background and `user` is a promise',
            'It compiles and blocks the thread until the request finishes',
            'Compile error: the call must be marked with `await`',
            'It runs on the main thread',
          ],
          answer: 2,
          explain: 'Swift makes every suspension point visible. If you want the work to start now and finish later, say so with `async let` or a `Task`.',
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
    {
      id: 'structured-concurrency',
      title: 'Structured concurrency & cancellation',
      summary: 'async let, task groups, and why child tasks cannot outlive their scope.',
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: "A JavaScript promise is **unstructured**: once started it lives on its own, even if the function that made it has returned or thrown. Swift's default is **structured**: child tasks belong to a scope, and the scope does not finish until they do. That one rule gives you automatic cancellation and error propagation.",
        },
        {
          kind: 'compare',
          swift: `func loadDashboard() async throws -> Dashboard {
    async let profile = api.profile()
    async let feed = api.feed()
    async let alerts = api.alerts()
    return try await Dashboard(
        profile: profile, feed: feed, alerts: alerts
    )
}

// The caller owns the lifetime
let task = Task { try await loadDashboard() }
task.cancel()   // cancels loadDashboard AND all three children`,
          ts: `async function loadDashboard(signal: AbortSignal): Promise<Dashboard> {
  const [profile, feed, alerts] = await Promise.all([
    api.profile({ signal }),
    api.feed({ signal }),
    api.alerts({ signal }),
  ])
  return { profile, feed, alerts }
}

const controller = new AbortController()
const promise = loadDashboard(controller.signal)
controller.abort()  // works only because every call was handed the signal`,
          tsLang: 'typescript',
          go: `func loadDashboard(ctx context.Context) (Dashboard, error) {
    g, ctx := errgroup.WithContext(ctx)
    var d Dashboard
    g.Go(func() (err error) { d.Profile, err = api.Profile(ctx); return })
    g.Go(func() (err error) { d.Feed, err = api.Feed(ctx); return })
    g.Go(func() (err error) { d.Alerts, err = api.Alerts(ctx); return })
    return d, g.Wait()
}

ctx, cancel := context.WithCancel(context.Background())
go loadDashboard(ctx)
cancel() // every call that was passed ctx sees it`,
          goNote: '`errgroup` with a `context` is Go\'s nearest match to structured concurrency: when one goroutine fails, the shared context is cancelled and `Wait` returns the first error.',
          note: "In Swift nothing is passed down: children inherit cancellation from their parent. If one `async let` throws, the others are cancelled and awaited before the function exits. `Promise.all` rejects on the first failure but leaves the other requests running.",
        },
        {
          kind: 'text',
          body: "When the number of tasks is only known at runtime, use a **task group**, the Swift version of `Promise.all(ids.map(...))`.",
        },
        {
          kind: 'compare',
          swift: `func loadProfiles(ids: [Int]) async throws -> [Profile] {
    try await withThrowingTaskGroup(of: Profile.self) { group in
        for id in ids {
            group.addTask { try await api.profile(id: id) }
        }
        var profiles: [Profile] = []
        for try await profile in group {   // arrives as each finishes
            profiles.append(profile)
        }
        return profiles
    }
}`,
          ts: `async function loadProfiles(
  ids: number[],
  signal: AbortSignal,
): Promise<Profile[]> {
  // results come back in input order
  return Promise.all(ids.map((id) => api.profile(id, { signal })))
}`,
          tsLang: 'typescript',
          go: `func loadProfiles(ctx context.Context, ids []int) ([]Profile, error) {
    g, ctx := errgroup.WithContext(ctx)
    g.SetLimit(8) // optional: cap how many run at once
    profiles := make([]Profile, len(ids))
    for i, id := range ids {
        g.Go(func() (err error) {
            profiles[i], err = api.Profile(ctx, id)
            return err
        })
    }
    return profiles, g.Wait()
}`,
          goNote: 'Writing to distinct slice indexes from different goroutines is safe, which is why this needs no mutex.',
          note: 'A task group hands results back in **completion order**, not input order. If order matters, return the index with each result and sort afterwards.',
        },
        {
          kind: 'table',
          headers: ['Cancellation', 'Swift', 'JavaScript', 'Go'],
          rows: [
            ['Cancel', '`task.cancel()`', '`controller.abort()`', '`cancel()` from `context.WithCancel`'],
            ['Check in your own code', '`try Task.checkCancellation()` or `Task.isCancelled`', '`signal.throwIfAborted()` or `signal.aborted`', '`ctx.Err()` or `<-ctx.Done()`'],
            ['Reaches children automatically', 'Yes', 'No, you pass the signal down', 'Only where you pass `ctx`'],
            ['Error you see', '`CancellationError` (URLSession: `URLError(.cancelled)`)', '`AbortError`', '`context.Canceled`'],
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Cancellation is cooperative everywhere',
          body: 'Cancelling does not stop code mid-instruction. `URLSession` and `Task.sleep` check for you and throw. A tight loop of your own must call `Task.checkCancellation()` or look at `Task.isCancelled`, or it will run to the end.',
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Task { } is the escape hatch',
          body: "`Task { }` and `Task.detached { }` are **not** children of the code that started them. Cancelling the caller does not cancel them. Keep the handle and cancel it yourself, or let SwiftUI's `.task` modifier do it for you.",
        },
        {
          kind: 'quiz',
          id: 'structured-1',
          question: 'Inside one function you start `async let a = f()` and `async let b = g()`, then `try await a`. `f` throws. What happens to `g`?',
          options: [
            'It keeps running in the background after the function returns',
            'It is cancelled and awaited before the function returns',
            'Nothing: `async let` tasks are independent of each other',
            'The program crashes',
          ],
          answer: 1,
          explain: 'Child tasks cannot outlive their scope. When the scope exits by throwing, unawaited children are cancelled and implicitly awaited first.',
        },
        {
          kind: 'quiz',
          id: 'structured-2',
          question: '`Promise.all([a(), b()])` rejects because `a()` failed. What happens to the request started by `b()`?',
          options: [
            'It is cancelled automatically',
            'It keeps running unless you wired an `AbortSignal` into it',
            'It throws as well',
            'It is retried once',
          ],
          answer: 1,
          explain: '`Promise.all` only settles its own result early. It has no link to the other promises, so cancelling them is up to you.',
        },
        {
          kind: 'exercise',
          title: 'Fan out and cancel',
          steps: [
            'Write `func squares(_ numbers: [Int]) async -> [Int: Int]` using `withTaskGroup`. Each child task returns `(n, n * n)`; collect the results into a dictionary.',
            'Write `func countUntilCancelled() async -> Int` that adds 1 to a counter in a loop, calling `await Task.yield()` each time round, and returns the count as soon as `Task.isCancelled` is true.',
            'Run the tests below. They cancel a task after 50 ms and check your loop noticed.',
          ],
          tests: String.raw`Task {
    let result = await squares([1, 2, 3, 4])
    assert(result == [1: 1, 2: 4, 3: 9, 4: 16], "got \(result)")

    let worker = Task { await countUntilCancelled() }
    try? await Task.sleep(for: .milliseconds(50))
    worker.cancel()
    let count = await worker.value
    assert(count > 0, "it should have counted before the cancel")

    print("✅ Fan out and cancel passed")
}`,
        },
      ],
    },
    {
      id: 'actors',
      title: 'Actors & @MainActor',
      summary: 'Protecting shared state, the reentrancy trap, and the UI thread.',
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: "An **actor** is a type whose mutable state can only be touched by one task at a time. Calls from outside must `await`, which queues them. **`@MainActor`** is a built-in actor that stands for the UI thread: all UI updates must happen there.",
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
          kind: 'text',
          body: "Actors remove **data races**. They do not remove **logical races**. An actor is *reentrant*: when one of its methods hits an `await`, the actor is free to run another call. Here two callers can both miss the cache and both download:",
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Safe from data races, still downloads twice',
          code: `actor NaiveLoader {
    private var cache: [URL: Data] = [:]

    func data(for url: URL) async throws -> Data {
        if let hit = cache[url] { return hit }
        let (data, _) = try await URLSession.shared.data(from: url)
        // ⚠️ suspended above: a second caller can enter and also miss
        cache[url] = data
        return data
    }
}`,
        },
        {
          kind: 'text',
          body: 'The fix is the same idea in every language: remember the request that is **in flight**, and let later callers join it.',
        },
        {
          kind: 'compare',
          swift: `actor ImageLoader {
    private var inFlight: [URL: Task<Data, Error>] = [:]

    func data(for url: URL) async throws -> Data {
        if let existing = inFlight[url] {
            return try await existing.value      // join the running request
        }
        let task = Task { try await URLSession.shared.data(from: url).0 }
        inFlight[url] = task
        defer { inFlight[url] = nil }
        return try await task.value
    }
}`,
          ts: `class ImageLoader {
  private inFlight = new Map<string, Promise<Blob>>()

  data(url: string): Promise<Blob> {
    const existing = this.inFlight.get(url)
    if (existing) return existing                // join the running request

    const request = fetch(url)
      .then((res) => res.blob())
      .finally(() => this.inFlight.delete(url))
    this.inFlight.set(url, request)
    return request
  }
}`,
          tsLang: 'typescript',
          go: `var group singleflight.Group

func loadImage(url string) ([]byte, error) {
    v, err, _ := group.Do(url, func() (any, error) {
        return download(url) // runs once per key at a time
    })
    if err != nil {
        return nil, err
    }
    return v.([]byte), nil
}`,
          goNote: '`singleflight` from `golang.org/x/sync` is the standard library-adjacent answer to exactly this problem.',
          note: "Notice the TypeScript version has the same shape, and needs it for the same reason: the gap between `await` and the cache write exists in both languages. Swift just makes the gap run in parallel.",
        },
        {
          kind: 'table',
          headers: ['Keyword', 'Meaning'],
          rows: [
            ['`actor`', 'One task at a time touches its state; outside callers `await`'],
            ['`@MainActor`', 'A global actor for the UI thread; put view models here'],
            ['`nonisolated`', 'Opt a method out of the actor. It cannot touch the actor\'s state'],
            ['`Task { }` inside an actor', 'Inherits the actor, so it runs where its parent runs'],
            ['`Task.detached { }`', 'Inherits nothing; runs off the actor'],
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Keeping work off the main thread',
          body: "Anything slow (parsing, image decoding, disk) blocks the UI if it runs on `@MainActor`. In Swift 6.2 and later (Xcode 26), mark such a function `@concurrent` to run it on the background pool, and note that new app projects may default everything to the main actor. Check the \"Default Actor Isolation\" build setting in your project.",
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
          kind: 'quiz',
          id: 'actors-2',
          question: 'Two tasks call `NaiveLoader.data(for:)` with the same URL at the same moment. How many downloads can start?',
          options: [
            'Exactly one, because actors run one call at a time',
            'Possibly two: the actor can run the second call while the first is suspended at `await`',
            'Always two',
            'None: the compiler rejects the code',
          ],
          answer: 1,
          explain: 'An actor serializes access to its state, but it is reentrant. The first call suspends at the download, so the second runs, sees an empty cache, and starts its own download.',
        },
        {
          kind: 'exercise',
          title: 'Make it safe',
          steps: [
            'Write `actor Counter` with `private(set) var value = 0` and `func increment()`.',
            'Write `actor Memo` with `func value(for key: String, compute: @escaping @Sendable () async -> Int) async -> Int` that runs `compute` only once per key, even when many callers ask at the same time. Hint: store a `Task<Int, Never>` per key, like the image loader.',
            'Run the tests below. If `compute` runs more than once, you have the reentrancy bug.',
          ],
          tests: String.raw`Task {
    let counter = Counter()
    await withTaskGroup(of: Void.self) { group in
        for _ in 0..<1000 {
            group.addTask { await counter.increment() }
        }
    }
    let total = await counter.value
    assert(total == 1000, "expected 1000, got \(total)")

    let calls = Counter()
    let memo = Memo()
    let results = await withTaskGroup(of: Int.self) { group in
        for _ in 0..<5 {
            group.addTask {
                await memo.value(for: "answer") {
                    await calls.increment()
                    try? await Task.sleep(for: .milliseconds(100))
                    return 42
                }
            }
        }
        var all: [Int] = []
        for await result in group { all.append(result) }
        return all
    }
    let computed = await calls.value
    assert(results == [42, 42, 42, 42, 42], "got \(results)")
    assert(computed == 1, "compute ran \(computed) times; it should run once")

    print("✅ Make it safe passed")
}`,
        },
      ],
    },
    {
      id: 'sendable',
      title: 'Sendable: what may cross threads',
      summary: 'The compiler checks what you hand between tasks, like a structured clone with rules.',
      minutes: 7,
      blocks: [
        {
          kind: 'text',
          body: "When JavaScript sends data to a Worker, `postMessage` **copies** it (a structured clone), so the two sides never share memory. Swift lets tasks share memory, so instead it asks each type: *is it safe to hand to another task?* The answer is the `Sendable` protocol, and the compiler checks it.",
        },
        {
          kind: 'compare',
          swift: `struct Job: Sendable {          // value type: each task gets its own copy
    let id: Int
    let rows: [Row]
}

final class Cache {             // mutable class: NOT Sendable
    var hits = 0
}

func run(_ job: Job, cache: Cache) async {
    await Task.detached {
        process(job)            // ✅ Sendable value
        cache.hits += 1         // ❌ capture of non-Sendable 'Cache'
    }.value                     //    in a @Sendable closure
}`,
          ts: `const worker = new Worker(new URL('./parse.ts', import.meta.url), {
  type: 'module',
})

worker.postMessage({ id: 1, rows })      // copied, never shared
worker.onmessage = (e: MessageEvent<Result>) => {
  render(e.data)
}`,
          tsLang: 'typescript',
          go: `jobs := make(chan Job)
results := make(chan Result)

go func() {
    for j := range jobs {
        results <- process(j) // by convention the receiver now owns j
    }
}()

jobs <- Job{ID: 1, Rows: rows}`,
          goNote: 'Go\'s motto is "share memory by communicating", but nothing stops two goroutines from holding the same pointer. `go test -race` finds mistakes at test time; Swift finds them at compile time.',
          note: 'JavaScript solves this at runtime by copying. Swift solves it at compile time by checking types. Same goal: no two threads ever mutate the same memory.',
        },
        {
          kind: 'table',
          headers: ['Type', 'Sendable?'],
          rows: [
            ['`struct`/`enum` whose members are all Sendable', '✅ Automatically (for non-public types)'],
            ['`actor`', '✅ Always; callers go through `await`'],
            ['`final class` with only `let` properties that are Sendable', '✅'],
            ['Class with mutable `var` properties', '❌ Unless you isolate it (`@MainActor`) or make it an actor'],
            ['Closure passed to `Task`, `addTask`', 'Must be `@Sendable`: it may only capture Sendable values'],
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Fixing a Sendable error: try in this order',
          body: '**1.** Make the type a `struct`. **2.** Make it an `actor`. **3.** Isolate it to `@MainActor`. **4.** Last resort: `@unchecked Sendable` with your own lock and a comment explaining why it is safe. You are promising the compiler something it cannot verify.',
        },
        {
          kind: 'quiz',
          id: 'sendable-1',
          question: 'Which value can you capture in a `Task.detached` closure without a Sendable warning?',
          options: [
            'A `final class` with `var` properties',
            'A struct containing only `String` and `Int` fields',
            'A `UIViewController`',
            'A mutable local `var`',
          ],
          answer: 1,
          explain: 'A struct of Sendable fields is copied into the task, so nothing is shared. Mutable classes, view controllers and captured `var`s all risk two threads touching the same memory.',
        },
      ],
    },
    {
      id: 'async-streams',
      title: 'AsyncSequence & AsyncStream',
      summary: 'for await, producing values over time, and wrapping callback APIs.',
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: "`await` gives you one value later. An **`AsyncSequence`** gives you many values over time, and you read it with `for await`. It is Swift's version of a JavaScript async iterable. **`AsyncStream`** is how you build one yourself.",
        },
        {
          kind: 'compare',
          swift: `func countdown(from n: Int) -> AsyncStream<Int> {
    AsyncStream { continuation in
        Task {
            for i in stride(from: n, through: 1, by: -1) {
                continuation.yield(i)
                try? await Task.sleep(for: .milliseconds(10))
            }
            continuation.finish()
        }
    }
}

for await n in countdown(from: 3) {
    print(n)   // 3, 2, 1
}`,
          ts: `async function* countdown(from: number) {
  for (let i = from; i >= 1; i--) {
    yield i
    await new Promise((resolve) => setTimeout(resolve, 10))
  }
}

for await (const n of countdown(3)) {
  console.log(n)   // 3, 2, 1
}`,
          tsLang: 'typescript',
          go: `func countdown(from int) <-chan int {
    ch := make(chan int)
    go func() {
        defer close(ch)
        for i := from; i >= 1; i-- {
            ch <- i
            time.Sleep(10 * time.Millisecond)
        }
    }()
    return ch
}

for n := range countdown(3) {
    fmt.Println(n) // 3, 2, 1
}`,
          goNote: 'A Go channel plays the role of the stream: `close` ends it and `for range` reads it.',
          note: 'The loop ends when the stream is finished (`continuation.finish()`), when the consuming task is cancelled, or when you `break`.',
        },
        {
          kind: 'text',
          body: "`AsyncStream` is also the bridge from callback-style APIs. `onTermination` is your cleanup hook, like a `useEffect` cleanup:",
        },
        {
          kind: 'code',
          lang: 'swift',
          code: `func locations(from provider: LocationProvider) -> AsyncStream<Location> {
    AsyncStream { continuation in
        provider.onUpdate = { continuation.yield($0) }
        continuation.onTermination = { _ in provider.stop() }
        provider.start()
    }
}

for await location in locations(from: provider) {
    // runs for every update until this task is cancelled
}`,
        },
        {
          kind: 'table',
          headers: ['Swift', 'JavaScript'],
          rows: [
            ['`AsyncSequence`', 'Async iterable (`Symbol.asyncIterator`)'],
            ['`for await x in seq`', '`for await (const x of seq)`'],
            ['`AsyncStream`', 'Async generator, or a `ReadableStream`'],
            ['`URLSession.shared.bytes(from:)` then `.lines`', '`fetch` body stream'],
            ['`NotificationCenter.default.notifications(named:)`', '`addEventListener`'],
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Buffering',
          body: 'An `AsyncStream` buffers every value the producer yields until the consumer asks for it (the default is unbounded). For a fast producer, pass a `bufferingPolicy` such as `.bufferingNewest(1)` when only the latest value matters.',
        },
        {
          kind: 'quiz',
          id: 'streams-1',
          question: 'How does a `for await` loop over an `AsyncStream` end on its own?',
          options: [
            'When the stream has no values buffered right now',
            'When the producer calls `continuation.finish()`',
            'After the first value',
            'It never ends; you must always `break`',
          ],
          answer: 1,
          explain: 'An empty buffer just means the loop waits for the next value. The loop ends when the producer finishes the stream, when the consumer is cancelled, or when you `break`.',
        },
        {
          kind: 'exercise',
          title: 'Countdown stream',
          steps: [
            'Write `func countdown(from n: Int) -> AsyncStream<Int>` that yields `n`, `n - 1`, … `1`, pausing 10 ms between values, then finishes.',
            'Write `func collectEvens(from stream: AsyncStream<Int>) async -> [Int]` that reads the stream with `for await` and returns only the even values.',
            'Run the tests below.',
          ],
          tests: String.raw`Task {
    var got: [Int] = []
    for await n in countdown(from: 3) { got.append(n) }
    assert(got == [3, 2, 1], "got \(got)")

    let evens = await collectEvens(from: countdown(from: 6))
    assert(evens == [6, 4, 2], "got \(evens)")

    print("✅ Countdown stream passed")
}`,
        },
      ],
    },
    {
      id: 'concurrency-swiftui',
      title: 'Concurrency in SwiftUI',
      summary: '.task, .task(id:), and view models on @MainActor: the React effect patterns, rebuilt.',
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: "In React you reach for `useEffect` plus an `AbortController` and a cleanup function. SwiftUI folds all three into one modifier. **`.task`** starts async work when the view appears and **cancels it when the view disappears**. **`.task(id:)`** also cancels and restarts whenever the id changes. That is a debounced, cancel-the-stale-request search in a few lines.",
        },
        {
          kind: 'compare',
          swift: `struct SearchView: View {
    @State private var query = ""
    @State private var results: [Item] = []

    var body: some View {
        List(results) { Text($0.name) }
            .searchable(text: $query)
            .task(id: query) {
                // restarts, and cancels the old run, when query changes
                do {
                    try await Task.sleep(for: .milliseconds(300))  // debounce
                    results = try await api.search(query)
                } catch {
                    // cancelled by a newer keystroke, or the request failed
                }
            }
    }
}`,
          ts: `function Search() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<Item[]>([])

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        setResults(await api.search(query, { signal: controller.signal }))
      } catch {
        // aborted by a newer keystroke, or the request failed
      }
    }, 300)
    return () => {            // runs when query changes or on unmount
      clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  return <input value={query} onChange={(e) => setQuery(e.target.value)} />
}`,
          tsLang: 'tsx',
          note: '`Task.sleep` throws when its task is cancelled, so the debounce falls out of cancellation. No timer and no controller to manage.',
        },
        {
          kind: 'table',
          headers: ['React', 'SwiftUI'],
          rows: [
            ['`useEffect(() => { ... }, [])`', '`.task { ... }`'],
            ['`useEffect` with deps and cleanup', '`.task(id: dep) { ... }`'],
            ['`AbortController` wiring', 'Automatic: the task is cancelled for you'],
            ['`setState` after an `await`', 'Assign to `@State`; the view body runs on the main actor'],
            ['Heavy work off the UI thread', 'A `nonisolated`/`@concurrent` function, or `Task.detached`, then `await` it'],
          ],
        },
        {
          kind: 'text',
          body: 'For anything beyond a view, put the logic in an `@Observable` model on `@MainActor`. Everything it touches that the UI reads is then isolated to the right thread.',
        },
        {
          kind: 'code',
          lang: 'swift',
          code: `@MainActor
@Observable
final class SearchModel {
    var results: [Item] = []
    var errorMessage: String?

    func search(_ query: String) async {
        do {
            results = try await api.search(query)
            errorMessage = nil
        } catch {
            guard !Task.isCancelled else { return }   // a newer search replaced this one
            errorMessage = error.localizedDescription
        }
    }
}

// In the view:  .task(id: query) { await model.search(query) }`,
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: "Don't start work with onAppear { Task { } }",
          body: "A `Task` made in `onAppear` or `init` is unstructured: nothing cancels it when the view goes away, so it can write to state long after the screen is gone. Prefer `.task`, which is tied to the view's lifetime.",
        },
        {
          kind: 'quiz',
          id: 'swiftui-async-1',
          question: 'In `.task(id: query) { ... }`, what happens to a still-running request when `query` changes?',
          options: [
            'It finishes, and its result is discarded',
            'SwiftUI cancels the old task and starts a new one',
            'Both run to completion in parallel',
            'You must cancel it by hand',
          ],
          answer: 1,
          explain: 'Changing the id cancels the running task and starts a fresh one, the same job a `useEffect` cleanup does. Cancellation is cooperative, so the old work stops at its next `await` that checks for it, such as `Task.sleep` or a `URLSession` call.',
        },
        {
          kind: 'exercise',
          title: 'Debounced search',
          steps: [
            'Create a SwiftUI view with a `TextField` bound to `@State private var query`.',
            'Add `.task(id: query)` that waits 300 ms with `Task.sleep`, then prints `"searching: \\(query)"`.',
            'In the Preview, type several letters quickly. Only the **last** query should print, once you pause.',
          ],
          testNote: 'This is UI behavior, so there is nothing to assert in a playground. Check it in the Preview: type fast and confirm the console shows one search, not one per keystroke.',
        },
      ],
    },
  ],
}
