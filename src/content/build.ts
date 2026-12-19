/**
 * Build track: learn by shipping a counter-adversary command app for an intel
 * leader, one screen at a time. Each mission links back to curriculum lessons
 * only when you need them, and points at one of the bets about where the
 * industry is heading.
 */

export interface ConceptLink {
  /** A lesson id from the curriculum. */
  lesson: string
  why: string
}

export interface Mission {
  id: string
  title: string
  goal: string
  /** Ids of the bets (see `bets`) this mission makes the case for. */
  bets: number[]
  /** What to sketch before writing any code. */
  sketch: string
  build: string[]
  concepts: ConceptLink[]
  polish: string
  doneWhen: string
  /** Topics that go past the curriculum; learn them from Apple's docs. */
  beyond?: string
}

export interface Bet {
  id: number
  title: string
  body: string
}

/** Who the app is for. */
export const persona = {
  role: 'Head of a global counter-adversary intelligence org',
  summary:
    'Runs hundreds of analysts, threat hunters and researchers who track nation-state, eCrime and hacktivist adversaries, and briefs executives, customers and government officials. Checks the app on a phone, between meetings and briefings.',
  questions: ['What moved?', 'How sure are we?', 'What do I say about it?'],
}

/** Where the puck is going: your bets, not facts. Every mission argues for at least one. */
export const bets: Bet[] = [
  {
    id: 1,
    title: 'Actor-first, change-first',
    body: 'An intel leader scans for movement (escalating, new, resurfaced), not a severity list.',
  },
  {
    id: 2,
    title: 'Brief-ready by default',
    body: 'Every screen can turn into 3–4 sentences he could say aloud to an official or a customer.',
  },
  {
    id: 3,
    title: 'Humans supervise agents',
    body: 'AI agents running attack-and-defend loops do the work. The leader approves, rejects and sets limits, and the phone is where that happens.',
  },
  {
    id: 4,
    title: 'Trust is the UI',
    body: 'Confidence, attribution strength and an agent’s reasoning trail matter more than colors.',
  },
  {
    id: 5,
    title: 'Glanceable, not opened',
    body: 'The best exec app is often a widget, a notification or a Live Activity, not a screen you navigate.',
  },
  {
    id: 6,
    title: 'On-device and private',
    body: 'Summaries are generated on the phone and nothing leaves it, which also fits the demo’s no-network rule.',
  },
]

export const buildLoop = [
  { title: 'Sketch', body: 'Draw the screen first, fast and rough. Five minutes, no detail.' },
  { title: 'Build it ugly', body: 'Get it running on a real device with mock data. Ugly code is fine.' },
  { title: 'Unblock', body: 'Stuck? Open only the lesson linked to that problem, then go straight back.' },
  { title: 'Polish one thing', body: 'One animation, one transition, one haptic. This is the craft part.' },
  { title: 'Ship it', body: 'It runs on your phone or iPad before you call it done.' },
]

/** Demo rules every mission follows. */
export const guardrails = [
  'Real adversary names and MITRE ATT&CK group IDs are fine. Change labels, confidence, agent proposals and summaries are invented, so show a small “Demo data” tag.',
  'No company logos, wordmarks or product names. Agents get generic names like “Hunter agent” and “Sentinel agent”, so the app reads as your idea.',
  'No network calls anywhere. Everything comes from bundled mock JSON.',
]

export const missions: Mission[] = [
  {
    id: 'adversary-pulse',
    title: 'Adversary pulse',
    goal: 'The home feed, actor-first: who is moving, what changed, and how sure we are. Everything else hangs off this list.',
    bets: [1, 4],
    sketch: 'Sketch one row at full size: adversary name, a status badge showing how far above normal it is (▲ 1.9×), the one-line `changeSummary`, chips for nexus, sector and region, and a confidence word. Then sketch the whole screen: category chips on top, a one-line count summary, and the list grouped into status sections, with quiet and steady collapsed at the bottom.',
    build: [
      'New Xcode project (iOS, SwiftUI). Add the mock `adversaries.json` to the bundle: 18 adversaries with real MITRE IDs, names and techniques, plus invented activity. Its README lists every field and the label rules.',
      'Model it as `struct Adversary: Codable, Identifiable` with `enum Category` (nation, ecrime, hacktivist) and `enum Confidence: String` (low, moderate, high), and decode the file once at launch. Invented entries have no MITRE id, so give `Identifiable` a key that is never `nil`.',
      'Compute the status in Swift, not in the JSON: `baseline` (average of the 8 weeks before this one), `relativeChange` (this week ÷ baseline, `nil` when the baseline is 0) and `var change: Change` from the six rules in the README. Add a Swift Testing test that checks every entry against `expectedLabel`.',
      'Render a `List` with one `Section` per status (escalating, new and resurfaced, shifted), biggest `relativeChange` first, and put quiet and steady in a collapsed `DisclosureGroup` at the bottom.',
      'Pin a row of category chips (All, Nation-state, eCrime, Hacktivist) with `.safeAreaInset(edge: .top)`, with a one-line count summary under it (“5 escalating · 2 new · 4 shifted”).',
      'Run it on your iPhone, not just the simulator.',
    ],
    concepts: [
      { lesson: 'structs-classes', why: 'Why the model is a struct' },
      { lesson: 'enums', why: 'Category, Confidence and Change' },
      { lesson: 'functions-closures', why: 'Baseline math with `reduce` and `sorted`' },
      { lesson: 'views', why: 'Splitting out a row view' },
      { lesson: 'layout', why: 'HStack/VStack inside the row' },
    ],
    polish: 'Style the status badge with an SF Symbol plus text (▲ 1.9×, ✦ New) so color is never the only signal, and show confidence as a quiet caption word (“High confidence”). Tune its weight and placement until it reads at a glance without competing with the change.',
    doneWhen: 'You can tell what moved this week from one glance at your phone.',
  },
  {
    id: 'dossier',
    title: 'Adversary dossier',
    goal: 'Tap a row to open the full profile. The top of the screen is a brief-ready card he could read aloud in a meeting.',
    bets: [2, 4],
    sketch: 'Sketch the first screenful: header, the 3–4 sentence brief-ready card, then alias chips. Decide what earns a place above the fold.',
    build: [
      'Wrap the feed in `NavigationStack` and use `NavigationLink(value:)` with `.navigationDestination(for: Adversary.self)`.',
      'Detail view: a header (name, nexus, change label), the brief-ready card, cross-vendor aliases, an activity timeline and TTPs grouped by tactic.',
      'Add `brief`, `timeline` and `ttps` to the JSON as optionals, and show a graceful placeholder when one is missing.',
      'Add a “Copy brief” button that puts the card’s text on the clipboard.',
    ],
    concepts: [
      { lesson: 'navigation', why: 'Value-based navigation' },
      { lesson: 'optionals', why: 'Missing fields without crashes' },
      { lesson: 'enums', why: 'Computed color and symbol per change' },
    ],
    polish: 'Add a zoom transition: `.matchedTransitionSource` on the row and `.navigationTransition(.zoom(sourceID:in:))` on the detail, so the row grows into the header.',
    doneWhen: 'Row to dossier and back feels native, and the brief reads well out loud.',
  },
  {
    id: 'morning-brief',
    title: 'The 60-second brief',
    goal: 'A home tab that answers “what changed overnight?” in under a minute: movement counts, a 14-day trend and the top 3 movers.',
    bets: [1, 2],
    sketch: 'Sketch the brief on an iPhone screen and rank the cards by what he needs first. Sketch the quiet day too: what does “nothing moved” look like?',
    build: [
      'Move the data into an `@Observable` `IntelStore` shared by both tabs, with computed counts by change and category.',
      'Build the headline cards (“2 escalating · 1 new actor · 4 new TTPs”) and make each one tap through to a filtered feed.',
      'Add a Swift Charts `Chart` of 14 days of mock activity by category.',
      'Put Brief and Feed in a `TabView`, and add `.searchable` to the feed.',
    ],
    concepts: [
      { lesson: 'observable', why: 'One store, two tabs' },
      { lesson: 'layout', why: 'Cards and spacing' },
      { lesson: 'design', why: 'Hierarchy and system styles' },
      { lesson: 'functions-closures', why: '`filter` and `sorted` for the counts' },
    ],
    polish: 'Animate the numbers with `.contentTransition(.numericText())` and stagger the cards as they appear.',
    doneWhen: 'You’d hand your phone to an exec with this screen open.',
    beyond: 'Swift Charts isn’t in the curriculum. Learn it from Apple’s docs.',
  },
  {
    id: 'agent-inbox',
    title: 'Agent inbox',
    goal: 'The bet that sets this demo apart: mock AI agents propose actions, and the leader approves, rejects or asks why. Each proposal shows its confidence and reasoning trail.',
    bets: [3, 4],
    sketch: 'Sketch one proposal card (agent, proposed action, target adversary, confidence, Approve / Reject / Why?) and the “Why?” sheet with its reasoning steps and evidence.',
    build: [
      'Add `proposals.json`: `agent` (“Hunter agent”, “Sentinel agent”), `action` (publish alert, raise confidence, task a hunter, add detection), `adversaryId`, `confidence`, `reasoning: [String]`, `evidence: [String]`.',
      'Model `enum ProposalStatus { case pending, approved, rejected }` and keep proposals in the store.',
      'Show pending proposals as a list with `.swipeActions` to approve or reject, and open the reasoning trail in a `.sheet`.',
      'Add a guardrail: `approve()` throws if confidence is below a limit the leader sets in Settings, and the UI explains why.',
      'Add an Inbox tab with a badge count of pending proposals.',
    ],
    concepts: [
      { lesson: 'state', why: 'Where the source of truth lives' },
      { lesson: 'observable', why: 'Status changes across tabs' },
      { lesson: 'enums', why: 'Status as an enum' },
      { lesson: 'errors', why: 'A guardrail that throws' },
    ],
    polish: 'Give approve and reject `.sensoryFeedback`, animate the card out, and show a 5-second “Undo” toast.',
    doneWhen: 'You can clear the inbox in under 30 seconds and explain why you trusted each approval.',
  },
  {
    id: 'live-wire',
    title: 'Live wire',
    goal: 'Make the demo feel live without a network: simulated events stream in, rows update in place, and an escalation sends a notification.',
    bets: [3, 5],
    sketch: 'Sketch four frames: skeleton loading, a row changing state in place, the notification banner and the error state.',
    build: [
      'Make `load()` `async throws`, wait with `try await Task.sleep(for: .milliseconds(800))`, and model `enum LoadState { case loading, loaded, failed(Error) }`. Show it with `.redacted(reason: .placeholder)`.',
      'Write `func events() -> AsyncStream<IntelEvent>` that emits a scripted event every few seconds (new TTP, change escalates, new agent proposal).',
      'Consume it with `.task { for await event in store.events() { store.apply(event) } }` so rows and badges update in place.',
      'When an adversary escalates, schedule a local notification with `UNUserNotificationCenter`, after asking for permission at a sensible moment.',
    ],
    concepts: [
      { lesson: 'concurrency', why: 'async/await and .task' },
      { lesson: 'async-streams', why: 'Producing and consuming AsyncStream' },
      { lesson: 'concurrency-swiftui', why: 'Updating UI from async work' },
      { lesson: 'errors', why: 'The failed state' },
    ],
    polish: 'Highlight a row that just changed with a brief tint that fades out, and keep the list from jumping while you scroll.',
    doneWhen: 'Leave the app open for a minute and watch the feed change on its own, with no network.',
  },
  {
    id: 'on-device-brief',
    title: 'On-device summarizer',
    goal: 'Turn a dossier into talking points with Apple’s on-device model. Nothing leaves the phone, and older devices get a canned fallback.',
    bets: [2, 6],
    sketch: 'Sketch the “Talking points” sheet: the generating state, the result as 3 bullets, a regenerate button and the fallback version.',
    build: [
      'Import `FoundationModels` and check `SystemLanguageModel.default.availability`.',
      'Define `@Generable struct TalkingPoints { var points: [String] }` and call `session.respond(to:generating:)` with the dossier text.',
      'Hide it behind `protocol Summarizer`, with an on-device implementation and a canned one, so the demo never fails in front of an exec.',
      'Label the result “Generated on device”.',
    ],
    concepts: [
      { lesson: 'protocols', why: 'Swapping summarizers' },
      { lesson: 'concurrency', why: 'Awaiting the model' },
      { lesson: 'errors', why: 'Falling back cleanly' },
    ],
    polish: 'Stream the bullets in as they generate, using the session’s streaming API, instead of showing a spinner.',
    doneWhen: 'Airplane mode is on and you still get talking points.',
    beyond: 'The Foundation Models framework isn’t in the curriculum, and it needs an Apple Intelligence–capable device. Learn it from Apple’s docs.',
  },
  {
    id: 'glanceable',
    title: 'Glanceable',
    goal: 'Meet him where he already looks: a Lock Screen widget with the movement count, and a Live Activity while an escalation is open.',
    bets: [5],
    sketch: 'Sketch the small Home Screen widget, the rectangular Lock Screen widget and the Live Activity in the Dynamic Island, each with one number and one line.',
    build: [
      'Add a Widget Extension and share a small snapshot of the store with an App Group container.',
      'Build a `TimelineProvider` and support `.systemSmall` and `.accessoryRectangular`.',
      'Add a Live Activity with ActivityKit that starts when an adversary escalates and ends when it’s marked reviewed.',
      'Tapping the widget deep-links to that adversary’s dossier.',
    ],
    concepts: [
      { lesson: 'sandbox', why: 'App Groups and shared files' },
      { lesson: 'lifecycle', why: 'When widgets refresh' },
      { lesson: 'one-stack', why: 'One codebase, several surfaces' },
    ],
    polish: 'Design the widget for both tinted and full-color Lock Screens, and check it in StandBy.',
    doneWhen: 'You know what moved without opening the app.',
    beyond: 'WidgetKit and ActivityKit go past the curriculum. Learn them from Apple’s docs.',
  },
  {
    id: 'command-ipad',
    title: 'Command view + Pencil',
    goal: 'On iPad or a foldable, the same app becomes a command view, and Apple Pencil markup turns an attack chain into a briefing slide.',
    bets: [2],
    sketch: 'Sketch the three-column iPad layout next to the phone layout, then the markup flow: where the canvas lives and how you share the result.',
    build: [
      'Swap `NavigationStack` for `NavigationSplitView` (categories → adversaries → dossier) and check iPad, Split View and iPhone landscape.',
      'Wrap `PKCanvasView` in a `UIViewRepresentable` over a rendered attack-chain image, and show the `PKToolPicker`.',
      'Save `drawing.dataRepresentation()` per adversary id and reload it when the dossier opens.',
      'Add a `ShareLink` that exports the annotated image as a briefing graphic.',
    ],
    concepts: [
      { lesson: 'navigation', why: 'NavigationSplitView' },
      { lesson: 'one-stack', why: 'One codebase, many screens' },
      { lesson: 'protocols', why: 'Conforming to UIViewRepresentable' },
      { lesson: 'sandbox', why: 'Where drawings are saved' },
    ],
    polish: 'Add keyboard shortcuts with `.keyboardShortcut` and hover effects for iPads with a trackpad.',
    doneWhen: 'You mark up an attack chain, quit, reopen, and share it as an image.',
    beyond: 'PencilKit and bridging to UIKit go past the curriculum. This is the screen that makes the demo unmistakably yours.',
  },
  {
    id: 'ship-it',
    title: 'Ship & pitch',
    goal: 'Get it into someone else’s hands with a TestFlight build, and a 90-second walkthrough that tells the story.',
    bets: [],
    sketch: 'Sketch three app-icon ideas and storyboard the 90-second demo: one frame per bet you want to land.',
    build: [
      'Draw your own app icon (no company marks), then set the accent color and display name.',
      'Archive and upload to App Store Connect, then add testers.',
      'Write the demo script: brief → feed → dossier → agent inbox → widget, with one line each on where you think things are heading.',
      'Record a screen capture of the script as a backup for viewers without an iPhone.',
    ],
    concepts: [
      { lesson: 'signing', why: 'Certificates, profiles and TestFlight' },
      { lesson: 'tooling', why: 'Archiving and Swift Testing' },
    ],
    polish: 'Add Swift Testing tests for sorting, filtering and the approval guardrail so you can refactor without fear.',
    doneWhen: 'Someone installs it from TestFlight and gets the idea in 90 seconds.',
  },
]

/** Checklist keys for a mission: sketch, one per build step, then polish. */
export function missionKeys(m: Mission): string[] {
  return [`${m.id}:sketch`, ...m.build.map((_, i) => `${m.id}:${i}`), `${m.id}:polish`]
}

export const allBuildKeys = missions.flatMap(missionKeys)

export type MissionStatus = 'todo' | 'active' | 'done'

export interface MissionProgress {
  checked: number
  total: number
  status: MissionStatus
}

/** A mission counts as done only when you mark it complete; checked steps show how far along it is. */
export function missionProgress(m: Mission, checks: Set<string>, done: Set<string>): MissionProgress {
  const keys = missionKeys(m)
  const isDone = done.has(m.id)
  const checked = isDone ? keys.length : keys.filter((k) => checks.has(k)).length
  return { checked, total: keys.length, status: isDone ? 'done' : checked > 0 ? 'active' : 'todo' }
}

/**
 * Where you left off: the last mission you opened unless it's done, then the
 * first mission already in progress, then the first one not started.
 */
export function resumeMission(statusOf: (m: Mission) => MissionStatus, last?: string): Mission | undefined {
  const lastMission = missions.find((m) => m.id === last)
  if (lastMission && statusOf(lastMission) !== 'done') return lastMission
  return missions.find((m) => statusOf(m) === 'active') ?? missions.find((m) => statusOf(m) !== 'done')
}

export type BuildRoute = { kind: 'missions' } | { kind: 'strategy' } | { kind: 'mission'; mission: Mission }

/** `#/build` → missions, `#/build/strategy` → strategy, `#/build/<mission-id>` → that mission. */
export function parseBuildRoute(hash: string): BuildRoute {
  const seg = hash.match(/^#\/?build(?:\/([\w-]+))?/)?.[1]
  if (seg === 'strategy') return { kind: 'strategy' }
  const mission = missions.find((m) => m.id === seg)
  return mission ? { kind: 'mission', mission } : { kind: 'missions' }
}

export const missionHref = (id: string) => `#/build/${id}`

