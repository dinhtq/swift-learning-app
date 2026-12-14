/**
 * Build track: learn by shipping the threat-intel demo, screen by screen.
 * Each mission links back to curriculum lessons only when you need them.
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
  /** What to sketch before writing any code. */
  sketch: string
  build: string[]
  concepts: ConceptLink[]
  polish: string
  doneWhen: string
  /** Topics that go past the curriculum; learn them from Apple's docs. */
  beyond?: string
}

export const buildLoop = [
  { title: 'Sketch', body: 'Draw the screen first, fast and rough. Five minutes, no detail.' },
  { title: 'Build it ugly', body: 'Get it running on a real device with mock data. Ugly code is fine.' },
  { title: 'Unblock', body: 'Stuck? Open only the lesson linked to that problem, then go straight back.' },
  { title: 'Polish one thing', body: 'One animation, one transition, one haptic. This is the craft part.' },
  { title: 'Ship it', body: 'It runs on your phone or iPad before you call it done.' },
]

export const missions: Mission[] = [
  {
    id: 'threat-feed',
    title: 'Threat feed',
    goal: 'A scrolling list of adversaries loaded from a bundled mock JSON file. This is the home screen, and everything else hangs off it.',
    sketch: 'Sketch one row at full size. What should a CISO take in at a glance? Then sketch the list with 4–5 rows.',
    build: [
      'New Xcode project (iOS, SwiftUI). Add `adversaries.json` to the bundle with ~15 fake adversaries: name, origin, motivation, severity, lastSeen.',
      'Model it as `struct Adversary: Identifiable, Codable` and decode the file once at launch with `JSONDecoder`.',
      'Render `List(adversaries) { AdversaryRow(adversary: $0) }` with the name, origin and a severity label. Ugly is fine.',
      'Run it on your iPhone, not just the simulator.',
    ],
    concepts: [
      { lesson: 'structs-classes', why: 'Why the model is a struct' },
      { lesson: 'protocols', why: 'Identifiable & Codable' },
      { lesson: 'views', why: 'Splitting out a row view' },
      { lesson: 'layout', why: 'HStack/VStack inside the row' },
    ],
    polish: 'Give each row a severity color bar and an SF Symbol for motivation. Tune the spacing until it beats the App Store apps you think are badly made.',
    doneWhen: 'You can scroll a list of fake threats on your own phone.',
  },
  {
    id: 'adversary-detail',
    title: 'Adversary detail',
    goal: 'Tap a row to open a full profile with a hero header, TTPs and a recent-activity timeline.',
    sketch: 'Sketch the header and the first screenful. Decide what earns a place above the fold.',
    build: [
      'Wrap the feed in `NavigationStack`, then use `NavigationLink(value:)` with `.navigationDestination(for: Adversary.self)`.',
      'Detail view: a big header (name, origin, severity), then sections for TTPs and an activity timeline.',
      'Make severity and motivation `enum`s with computed `color` and `symbol` properties instead of comparing strings.',
      'Make some fields optional (e.g. `aliases: [String]?`) and handle them gracefully.',
    ],
    concepts: [
      { lesson: 'navigation', why: 'Value-based navigation' },
      { lesson: 'enums', why: 'Enums with computed properties' },
      { lesson: 'optionals', why: 'Missing fields without crashes' },
    ],
    polish: 'Add a zoom transition: `.matchedTransitionSource` on the row and `.navigationTransition(.zoom(sourceID:in:))` on the detail, so the row grows into the header.',
    doneWhen: 'Going from row to detail and back feels native, with no layout jumps.',
  },
  {
    id: 'filter-search',
    title: 'Search & filters',
    goal: 'Find a threat fast with a search bar and filter chips for severity and motivation.',
    sketch: 'Sketch the chip row in its selected and unselected states, plus the “no results” screen.',
    build: [
      'Move the array into an `@Observable` `ThreatStore` with `searchText` and `selectedSeverities`.',
      'Add `.searchable(text:)` and a horizontal row of filter chips above the list.',
      'Derive `filtered` as a computed property so the list stays in sync automatically.',
    ],
    concepts: [
      { lesson: 'state', why: 'Where the source of truth lives' },
      { lesson: 'observable', why: 'Sharing a store between views' },
      { lesson: 'functions-closures', why: '`filter` / `sorted` with closures' },
    ],
    polish: 'Animate chip selection with `withAnimation(.snappy)` and add `.sensoryFeedback(.selection, trigger:)` so each tap gives a small haptic.',
    doneWhen: 'Typing and tapping chips reshape the list instantly, with animation.',
  },
  {
    id: 'loading-states',
    title: 'Believable loading',
    goal: 'Make the demo feel live without making any network calls: a simulated async load, a skeleton state and an error state.',
    sketch: 'Sketch three frames: skeleton, loaded and error.',
    build: [
      'Make `load()` an `async throws` function that waits with `try await Task.sleep(for: .milliseconds(800))`, then decodes the bundled JSON.',
      'Model it as `enum LoadState { case loading, loaded([Adversary]), failed(Error) }` and switch on it in the view.',
      'Start it with `.task { await store.load() }` and add pull-to-refresh with `.refreshable`.',
    ],
    concepts: [
      { lesson: 'concurrency', why: 'async/await and .task' },
      { lesson: 'errors', why: 'throws and do/catch' },
      { lesson: 'enums', why: 'Enums with associated values' },
    ],
    polish: 'Show placeholder rows with `.redacted(reason: .placeholder)` while loading, and use `ContentUnavailableView` for the empty and error states.',
    doneWhen: 'A cold launch shows a skeleton, then the list fades in. A debug toggle can force the error screen.',
  },
  {
    id: 'dashboard',
    title: 'At-a-glance dashboard',
    goal: 'The CISO’s first screen: counts by severity, an activity trend chart and the week’s top 3 adversaries.',
    sketch: 'Sketch the dashboard on an iPhone screen and rank the cards by what an exec should see first.',
    build: [
      'Build a grid of stat cards with `LazyVGrid`, computed from the store.',
      'Add a Swift Charts `Chart` showing 14 days of mock activity.',
      'Put Dashboard and Feed in a `TabView`.',
    ],
    concepts: [
      { lesson: 'layout', why: 'Grids and spacing' },
      { lesson: 'observable', why: 'Computed stats from the store' },
      { lesson: 'design', why: 'Hierarchy and system styles' },
    ],
    polish: 'Animate the numbers with `.contentTransition(.numericText())` and stagger the cards as they appear.',
    doneWhen: 'You’d be comfortable handing your phone to an exec with this screen open.',
    beyond: 'Swift Charts isn’t in the curriculum. Make it your first “learn it from Apple’s docs” topic.',
  },
  {
    id: 'adaptive-ipad',
    title: 'iPad & foldable layout',
    goal: 'The same app, but using a big screen properly: sidebar, list and detail side by side.',
    sketch: 'Sketch the three-column iPad layout next to the compact phone layout.',
    build: [
      'Swap `NavigationStack` for `NavigationSplitView` (severity groups → list → detail).',
      'Check every screen on iPad, in Split View multitasking, and on iPhone in landscape.',
      'Fix whatever breaks with `ViewThatFits` or `@Environment(\\.horizontalSizeClass)`.',
    ],
    concepts: [
      { lesson: 'navigation', why: 'NavigationSplitView' },
      { lesson: 'one-stack', why: 'One codebase, many screens' },
      { lesson: 'design', why: 'Platform conventions' },
    ],
    polish: 'Add keyboard shortcuts with `.keyboardShortcut` and pointer hover effects for iPads with a keyboard and trackpad.',
    doneWhen: 'No matter how you resize the window on iPad, the layout never breaks or stretches.',
  },
  {
    id: 'pencil-notes',
    title: 'Pencil analyst notes',
    goal: 'Your signature feature: mark up an adversary’s attack chain with Apple Pencil and keep the sketch with the profile.',
    sketch: 'Sketch the annotation flow: where the canvas lives, how the tool picker appears and how you get back out.',
    build: [
      'Wrap `PKCanvasView` in a `UIViewRepresentable` and add it to a Notes section in the detail view.',
      'Show the `PKToolPicker`, then save `drawing.dataRepresentation()` to a file named by the adversary’s id.',
      'Reload the drawing when the detail view appears.',
    ],
    concepts: [
      { lesson: 'protocols', why: 'Conforming to UIViewRepresentable' },
      { lesson: 'sandbox', why: 'Where your files are allowed to go' },
      { lesson: 'lifecycle', why: 'Saving when the app backgrounds' },
    ],
    polish: 'Draw over a rendered attack-chain image, and add a `ShareLink` that shares the annotated picture.',
    doneWhen: 'You draw on the iPad, quit the app, reopen it, and the ink is still there.',
    beyond: 'PencilKit and bridging to UIKit go past the curriculum. This is the screen that makes the demo unmistakably yours.',
  },
  {
    id: 'ship-it',
    title: 'Ship to TestFlight',
    goal: 'Get it off your desk: an app icon, a display name and a TestFlight build that someone else can install.',
    sketch: 'Sketch three app-icon ideas and pick one.',
    build: [
      'Draw your own app icon, then set the accent color and display name.',
      'In Xcode, archive and upload to App Store Connect, then add yourself as an internal tester.',
      'Write a one-paragraph “what is this demo” note in TestFlight’s What to Test field.',
    ],
    concepts: [
      { lesson: 'signing', why: 'Certificates, profiles and TestFlight' },
      { lesson: 'tooling', why: 'Archiving and Swift Testing' },
    ],
    polish: 'Add 3 Swift Testing tests for the store’s filtering so you can refactor without fear.',
    doneWhen: 'The app installs from TestFlight on a device you didn’t build it from.',
  },
]

/** Checklist keys for a mission: sketch, one per build step, then polish. */
export function missionKeys(m: Mission): string[] {
  return [`${m.id}:sketch`, ...m.build.map((_, i) => `${m.id}:${i}`), `${m.id}:polish`]
}

export const allBuildKeys = missions.flatMap(missionKeys)
