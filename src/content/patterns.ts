import type { Module } from './types'

/**
 * Mobile design patterns: the established, expected ways iOS apps solve common
 * problems, each mapped to the stock SwiftUI component that implements it.
 * Builds on `navigation` (push, split view) and `design` (HIG, stock components)
 * without repeating them.
 */
export const patternsModule: Module = {
  id: 'patterns',
  title: 'Mobile design patterns',
  blurb: 'The patterns iPhone users already expect, and the stock SwiftUI piece that gives you each one.',
  lessons: [
    {
      id: 'patterns-map',
      title: 'The pattern map',
      summary: 'Which pattern solves which problem, and which SwiftUI component to reach for.',
      minutes: 5,
      blocks: [
        {
          kind: 'text',
          body: 'On the web you design the pattern and then build it. On iOS the patterns are **already built into the system and already in users\' muscle memory**. Your job is to recognize the problem and pick the matching pattern, so the mistake to avoid is inventing a custom one. A custom hamburger menu or a hand-rolled bottom sheet costs more to build and feels wrong.',
        },
        {
          kind: 'table',
          headers: ['Problem', 'Pattern', 'SwiftUI'],
          rows: [
            ['Switch between 2–5 top-level areas', 'Tab bar', '`TabView`'],
            ['Drill from a list into detail', 'Push navigation', '`NavigationStack`'],
            ['Browse and read side by side (iPad)', 'Split view', '`NavigationSplitView`'],
            ['A short task that interrupts the flow', 'Modal sheet', '`.sheet`, `.presentationDetents`'],
            ['Confirm something risky', 'Action sheet / alert', '`.confirmationDialog`, `.alert`'],
            ['Act on a row without opening it', 'Swipe actions', '`.swipeActions`'],
            ['Fetch the latest data', 'Pull to refresh', '`.refreshable`'],
            ['Find one item in many', 'Search', '`.searchable`'],
            ['Narrow a list quickly', 'Filter chips', '`ScrollView(.horizontal)` + `Button`'],
            ['Nothing to show, or something failed', 'Empty and error states', '`ContentUnavailableView`'],
            ['Edit settings and structured input', 'Grouped form', '`Form`, `Toggle`, `Picker`'],
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Pattern first, component second',
          body: 'When you sketch a screen, write the pattern name next to each region (tab bar, swipe action, sheet). If a region has no pattern name, you are probably about to build something custom, so stop and check whether a standard one fits.',
        },
        {
          kind: 'quiz',
          id: 'patterns-map-1',
          question: 'A user needs to switch between four equal top-level areas of your app. Which pattern fits?',
          options: ['A hamburger menu', 'A tab bar', 'A modal sheet', 'A split view'],
          answer: 1,
          explain: 'A tab bar is the iOS pattern for a few peer destinations. It keeps every area one tap away and always visible.',
        },
      ],
    },
    {
      id: 'patterns-structure',
      title: 'App structure: tabs, stacks, sheets',
      summary: 'How the three navigation patterns combine, and when to use a push versus a modal.',
      minutes: 7,
      blocks: [
        {
          kind: 'text',
          body: 'Most iOS apps nest the same three layers: a **tab bar** at the root, a **navigation stack** inside each tab, and **sheets** floating above. Each tab keeps its own stack, so switching tabs never loses your place.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Tab bar at the root, a stack per tab',
          code: String.raw`struct RootView: View {
    var body: some View {
        TabView {
            Tab("Brief", systemImage: "bolt.fill") {
                NavigationStack { BriefView() }
            }
            Tab("Feed", systemImage: "list.bullet") {
                NavigationStack { FeedView() }
            }
            Tab("Inbox", systemImage: "tray.fill") {
                NavigationStack { InboxView() }
            }
            .badge(3)                       // unread count
        }
    }
}`,
        },
        {
          kind: 'table',
          headers: ['Use a push when…', 'Use a sheet when…'],
          rows: [
            ['The next screen is deeper in the same content', 'The task is self-contained and has its own Done or Cancel'],
            ['The user will want Back to return here', 'The user is creating or editing something, then coming back'],
            ['It is a detail view of the row they tapped', 'It is a filter, a composer, a picker or a quick settings panel'],
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'A sheet that starts half height and can grow',
          code: String.raw`struct FeedView: View {
    @State private var showFilters = false

    var body: some View {
        List { /* rows */ }
            .navigationTitle("Feed")
            .toolbar {
                Button("Filters", systemImage: "line.3.horizontal.decrease") {
                    showFilters = true
                }
            }
            .sheet(isPresented: $showFilters) {
                FilterView()
                    .presentationDetents([.medium, .large])
                    .presentationDragIndicator(.visible)
            }
    }
}`,
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Keep tabs to five or fewer',
          body: 'Past five, iPhone collapses the extras into a "More" tab, which hides them. If you have more destinations than that, some of them are probably not top-level.',
        },
        {
          kind: 'quiz',
          id: 'patterns-structure-1',
          question: 'A user switches from the Feed tab to the Inbox tab and back. Where do they land?',
          options: [
            'On the Feed root, always',
            'Where they left off in the Feed stack',
            'On the first tab',
            'It depends on the sheet detents',
          ],
          answer: 1,
          explain: 'Each tab owns its own `NavigationStack`, so its navigation state survives switching tabs.',
        },
        {
          kind: 'exercise',
          title: 'Skeleton before content',
          steps: [
            'Create `RootView` with a `TabView` of three tabs, each wrapping a `NavigationStack` and a plain `Text` screen with a large navigation title.',
            'Give the third tab a `.badge(2)`.',
            'In the first tab, add a toolbar button that opens a `.sheet` with a `Text` and `.presentationDetents([.medium, .large])`.',
            'Run it, push nothing, and just check that tab switching and the sheet drag both feel native.',
          ],
          testNote: 'This is a layout check: nothing here can be asserted in a playground. Run the app and try each tab and the sheet by hand.',
        },
      ],
    },
    {
      id: 'patterns-lists',
      title: 'List interactions',
      summary: 'Swipe actions, pull to refresh, context menus, search and filter chips.',
      minutes: 8,
      blocks: [
        {
          kind: 'text',
          body: 'The list is the workhorse screen on iPhone. Users expect a small set of gestures on it, and each one is a single modifier.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Swipe actions, long-press menu and pull to refresh',
          code: String.raw`List(items) { item in
    ItemRow(item: item)
        .swipeActions(edge: .trailing) {
            Button(role: .destructive) { delete(item) } label: {
                Label("Dismiss", systemImage: "xmark")
            }
        }
        .swipeActions(edge: .leading) {
            Button { pin(item) } label: {
                Label("Pin", systemImage: "pin")
            }
            .tint(.orange)
        }
        .contextMenu {                       // long press
            Button("Copy brief", systemImage: "doc.on.doc") { copy(item) }
            Button("Share", systemImage: "square.and.arrow.up") { share(item) }
        }
}
.refreshable { await reload() }            // pull down`,
        },
        {
          kind: 'list',
          items: [
            '**Trailing swipe** is for the main or destructive action. **Leading swipe** is for a positive one like pin or mark read.',
            'Anything in a swipe or context menu should also be reachable another way, such as the detail screen. Gestures are shortcuts and users do not always discover them.',
            '`.refreshable` hands you an `async` closure. The spinner stays until it returns, so `await` the real work.',
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Search plus a row of filter chips',
          code: String.raw`enum Category: String, CaseIterable { case all = "All", nation = "Nation-state", ecrime = "eCrime" }

struct FeedView: View {
    @State private var query = ""
    @State private var category = Category.all

    var body: some View {
        VStack(spacing: 0) {
            ScrollView(.horizontal, showsIndicators: false) {
                HStack {
                    ForEach(Category.allCases, id: \.self) { c in
                        Button(c.rawValue) { category = c }
                            .buttonStyle(.bordered)
                            .tint(category == c ? .accentColor : .secondary)
                    }
                }
                .padding(.horizontal)
            }
            List(filteredItems) { ItemRow(item: $0) }
        }
        .searchable(text: $query)
    }
}`,
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Search is not filtering',
          body: '`.searchable` gives you the search bar and the text. You still write the filter yourself. Filter chips narrow by category, while search narrows by text, and users expect both to work together.',
        },
        {
          kind: 'quiz',
          id: 'patterns-lists-1',
          question: 'Where should the destructive swipe action usually go?',
          options: ['Leading edge', 'Trailing edge', 'Context menu only', 'Inside the row'],
          answer: 1,
          explain: 'iOS convention puts the primary or destructive action on the trailing edge, which is what a right-to-left swipe reveals.',
        },
        {
          kind: 'exercise',
          title: 'A list that behaves',
          steps: [
            'Take any list of 10 items and add a trailing swipe that removes a row, and a leading swipe that toggles a pin.',
            'Add `.refreshable` that waits one second (`try? await Task.sleep(for: .seconds(1))`) and then shuffles the items.',
            'Add `.searchable` and one row of two or three filter chips that work together with it.',
          ],
          testNote: 'These are gestures and animation, so nothing can be asserted in a playground. Run it on a device and check each interaction by hand.',
        },
      ],
    },
    {
      id: 'patterns-states',
      title: 'Empty, loading and error states',
      summary: 'Every screen has four states. Design the three you are tempted to skip.',
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: 'A screen with data is one of **four** states: loading, empty, error and loaded. Most first builds only handle loaded and look broken the moment data is slow, missing or wrong. The fix is to make state an enum and switch over it.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'One enum, four honest screens',
          code: String.raw`enum ViewState<T> {
    case loading
    case empty
    case failed(String)
    case loaded(T)
}

struct FeedScreen: View {
    @State private var state: ViewState<[Adversary]> = .loading

    var body: some View {
        switch state {
        case .loading:
            List(Adversary.placeholders) { AdversaryRow(adversary: $0) }
                .redacted(reason: .placeholder)       // skeleton rows
        case .empty:
            ContentUnavailableView(
                "Nothing moved",
                systemImage: "checkmark.shield",
                description: Text("No adversary activity changed since yesterday.")
            )
        case .failed(let message):
            ContentUnavailableView {
                Label("Could not load", systemImage: "exclamationmark.triangle")
            } description: {
                Text(message)
            } actions: {
                Button("Try again") { Task { await load() } }
            }
        case .loaded(let items):
            List(items) { AdversaryRow(adversary: $0) }
        }
    }
}`,
        },
        {
          kind: 'list',
          items: [
            '**Loading:** prefer a skeleton (`.redacted`) over a lone spinner when you know the shape of the content. Use `ProgressView` when you do not.',
            '**Empty:** say why it is empty and what to do next. A quiet day is good news, so write it that way.',
            '**Error:** say what failed in plain words and offer a retry. Never show a raw error description.',
            '**Search with no results:** `ContentUnavailableView.search(text: query)` is the stock version.',
          ],
        },
        {
          kind: 'quiz',
          id: 'patterns-states-1',
          question: 'Why model screen state as an enum instead of several booleans?',
          options: [
            'Enums render faster',
            'It makes impossible combinations like loading and failed at once unrepresentable',
            'Booleans cannot be used with @State',
            'SwiftUI requires an enum for switch statements',
          ],
          answer: 1,
          explain: 'With `isLoading` and `hasError` as separate booleans you can end up with both true. An enum has exactly one case at a time.',
        },
        {
          kind: 'exercise',
          title: 'Four states, one screen',
          steps: [
            'Add the `ViewState` enum and a view that switches over it, with a distinct look for each case.',
            'Add a temporary segmented `Picker` at the top that forces the state, so you can see every case without breaking your data.',
            'Make the error state\'s button flip the state back to `.loading`, then to `.loaded` after one second.',
          ],
          tests: String.raw`// Paste ViewState above.
func describe<T>(_ s: ViewState<T>) -> String {
    switch s {
    case .loading: return "loading"
    case .empty: return "empty"
    case .failed(let m): return "failed: \(m)"
    case .loaded: return "loaded"
    }
}

do {
    assert(describe(ViewState<[Int]>.loading) == "loading")
    assert(describe(ViewState<[Int]>.empty) == "empty")
    assert(describe(ViewState<[Int]>.failed("offline")) == "failed: offline")
    assert(describe(ViewState<[Int]>.loaded([1, 2])) == "loaded")
    print("All state checks passed")
}`,
        },
      ],
    },
    {
      id: 'patterns-input',
      title: 'Input, settings and feedback',
      summary: 'Forms, confirmation before risky actions, and haptics that say "it worked".',
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: 'Typing on a phone is slow, so the pattern is to **pick instead of type**. Use grouped forms with toggles, pickers and steppers, ask for as little as possible, and confirm before anything that cannot be undone.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'A settings screen is just a Form',
          code: String.raw`struct SettingsView: View {
    @AppStorage("alertsOn") private var alertsOn = true
    @AppStorage("digest") private var digest = Digest.morning

    var body: some View {
        Form {
            Section("Alerts") {
                Toggle("Escalation alerts", isOn: $alertsOn)
                Picker("Daily digest", selection: $digest) {
                    ForEach(Digest.allCases) { Text($0.label).tag($0) }
                }
            }
            Section("Data") {
                Button("Reset demo data", role: .destructive) { /* confirm first */ }
            }
        }
        .navigationTitle("Settings")
    }
}`,
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Confirm the risky thing, then give feedback',
          code: String.raw`struct ProposalCard: View {
    @State private var confirmReject = false
    @State private var approved = false

    var body: some View {
        HStack {
            Button("Reject", role: .destructive) { confirmReject = true }
            Button("Approve") { approved.toggle() }
                .buttonStyle(.borderedProminent)
        }
        .confirmationDialog("Reject this proposal?", isPresented: $confirmReject,
                            titleVisibility: .visible) {
            Button("Reject", role: .destructive) { /* reject */ }
        }
        .sensoryFeedback(.success, trigger: approved)     // haptic tap
    }
}`,
        },
        {
          kind: 'list',
          items: [
            '`.confirmationDialog` is for choosing among actions. `.alert` is for telling the user something that needs acknowledgement.',
            'Use `role: .destructive` so the system colors it red and puts it in the right place.',
            '`@AppStorage` persists small settings to `UserDefaults` with no extra code.',
            'Add a haptic only for outcomes that matter (approve, error), because constant buzzing teaches users to turn haptics off.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'Ask for permission in context',
          body: 'Do not request notifications or location on first launch. Ask at the moment the feature is needed, with one line of why, because the system prompt only gets one chance and a refusal is hard to undo.',
        },
        {
          kind: 'quiz',
          id: 'patterns-input-1',
          question: 'Which modifier fits "Are you sure you want to reject this?" with two or more choices?',
          options: ['.sheet', '.confirmationDialog', '.refreshable', '.contextMenu'],
          answer: 1,
          explain: '`.confirmationDialog` presents a short list of actions, with the destructive one marked, and is the standard confirm pattern.',
        },
      ],
    },
    {
      id: 'patterns-recipes',
      title: 'Patterns in the build missions',
      summary: 'Which patterns each mission uses, and how to study real apps before sketching.',
      minutes: 4,
      blocks: [
        {
          kind: 'text',
          body: 'Before each mission, read its row below and sketch with the pattern names already written on your screen. Then check how shipped apps solve the same problem.',
        },
        {
          kind: 'table',
          headers: ['Mission', 'Patterns', 'Lesson'],
          rows: [
            ['Adversary pulse', 'List, filter chips, swipe actions, empty state', '`patterns-lists`, `patterns-states`'],
            ['Adversary dossier', 'Push navigation, context menu, copy action', '`patterns-structure`'],
            ['The 60-second brief', 'Tab bar, cards, empty ("nothing moved")', '`patterns-structure`, `patterns-states`'],
            ['Agent inbox', 'Approve and reject, confirmation dialog, haptic', '`patterns-input`'],
            ['Live wire', 'Loading and error states, pull to refresh', '`patterns-states`, `patterns-lists`'],
            ['Command view', 'Split view, sheets', '`patterns-structure`'],
          ],
        },
        {
          kind: 'list',
          items: [
            'Open two or three shipped apps that solve your screen\'s problem and note which pattern they chose. A reference library like Mobbin is fast for this.',
            'Look at how they handle the empty and error states, since those are the ones tutorials skip.',
            'If every app does it the same way, that is the pattern. Copy it and put your effort into the content.',
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Break a pattern only on purpose',
          body: 'Custom design is cheap to imagine and expensive to build well. If you do depart from a standard pattern, be able to say in one sentence what the standard one failed to do for this user.',
        },
      ],
    },
  ],
}
