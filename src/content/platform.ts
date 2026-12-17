import type { Module } from './types'

export const platformModule: Module = {
  id: 'platform',
  title: "Apple's platform model",
  blurb: 'One stack, many devices — plus the sandbox, signing and tooling that wrap it.',
  lessons: [
    {
      id: 'one-stack',
      title: 'One stack, many idioms',
      summary: 'How iOS, iPadOS and macOS relate — and where UIKit and AppKit fit.',
      minutes: 6,
      blocks: [
        {
          kind: 'text',
          body: 'All Apple platforms share the **Swift language**, **Foundation** (networking, dates, files, JSON) and most frameworks. Each platform adds its own UI conventions on top.',
        },
        {
          kind: 'table',
          headers: ['Layer', 'iPhone / iPad', 'Mac'],
          rows: [
            ['Cross-platform UI', 'SwiftUI', 'SwiftUI'],
            ['Classic UI framework', 'UIKit', 'AppKit'],
            ['Shared foundation', 'Foundation, Swift stdlib, Combine, SwiftData, etc.', 'Same'],
            ['Kernel / OS', 'Darwin', 'Darwin'],
          ],
        },
        {
          kind: 'list',
          items: [
            '**iPadOS = iOS + more.** Same SDK, plus multitasking/multiple windows, pointer & keyboard, Apple Pencil. An iPhone app and iPad app are usually one target that adapts using size classes.',
            '**macOS is historically a different UI world** (AppKit). SwiftUI sits on top of both UIKit and AppKit, which makes it the natural choice for multiplatform work.',
            '**Escape hatches:** `UIViewRepresentable` / `NSViewRepresentable` let you embed UIKit/AppKit views inside SwiftUI when SwiftUI can\'t do something yet.',
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Adapting to size class',
          code: `struct Dashboard: View {
    @Environment(\\.horizontalSizeClass) private var sizeClass

    var body: some View {
        if sizeClass == .compact {
            VStack { Cards() }         // iPhone portrait
        } else {
            HStack { Cards() }         // iPad / Mac
        }
    }
}

#if os(macOS)
// Mac-only code
#endif`,
        },
        {
          kind: 'quiz',
          id: 'stack-1',
          question: 'What\'s the main UI framework that lets one codebase target iPhone, iPad and Mac?',
          options: ['UIKit', 'AppKit', 'SwiftUI', 'Foundation'],
          answer: 2,
          explain: 'SwiftUI is the cross-platform layer. UIKit is iOS/iPadOS; AppKit is macOS.',
        },
      ],
    },
    {
      id: 'lifecycle',
      title: 'App lifecycle & scenes',
      summary: 'The `App` entry point, scenes, and why the OS can kill you any time.',
      minutes: 5,
      blocks: [
        {
          kind: 'code',
          lang: 'swift',
          code: `@main
struct OtiApp: App {
    @Environment(\\.scenePhase) private var phase
    @State private var store = TaskStore()

    var body: some Scene {
        WindowGroup {
            RootView()
                .environment(store)
        }
        .onChange(of: phase) { _, newPhase in
            if newPhase == .background {
                store.save()      // persist before suspension
            }
        }

        #if os(macOS)
        Settings { SettingsView() }
        #endif
    }
}`,
        },
        {
          kind: 'list',
          items: [
            '`@main` marks the entry point — like your `main.tsx`.',
            'A **Scene** is a unit of UI the system manages. `WindowGroup` can spawn multiple windows on iPad and Mac.',
            '`scenePhase` is `.active`, `.inactive`, or `.background`.',
            'The OS can **suspend or terminate** a backgrounded app without warning. Save state when you go to background.',
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'A simple save/load with Codable (TaskItem must conform to Codable)',
          code: `extension TaskStore {
    private var fileURL: URL {
        URL.documentsDirectory.appending(path: "tasks.json")
    }

    func save() {
        guard let data = try? JSONEncoder().encode(tasks) else { return }
        try? data.write(to: fileURL)
    }

    func load() {
        guard let data = try? Data(contentsOf: fileURL) else { return }
        tasks = (try? JSONDecoder().decode([TaskItem].self, from: data)) ?? []
    }
}`,
        },
        {
          kind: 'text',
          body: 'For larger apps, **SwiftData** gives you a real persistent store with queries — worth exploring after this guide, but not covered here.',
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Web analogy',
          body: 'Think of `.background` as `visibilitychange → hidden`, except the tab might be killed right after and you get no `beforeunload`.',
        },
        {
          kind: 'quiz',
          id: 'lifecycle-1',
          question: 'When is the safest moment to persist unsaved user data?',
          options: [
            'When the app is terminated',
            'When scenePhase becomes .background',
            'In the App initializer',
            'Never — iOS saves it for you',
          ],
          answer: 1,
          explain: 'There\'s no reliable termination callback, so save when moving to background (or continuously with SwiftData).',
        },
      ],
    },
    {
      id: 'sandbox',
      title: 'Sandbox, permissions & entitlements',
      summary: 'Why your app can\'t just read the camera roll.',
      minutes: 5,
      blocks: [
        {
          kind: 'list',
          items: [
            'Every app runs in a **sandbox** with its own container. No poking at other apps\' files.',
            '**Privacy permissions** (camera, location, photos, contacts, mic) require a usage description string in `Info.plist` — e.g. `NSCameraUsageDescription`. Missing it = crash on access.',
            '**Entitlements** unlock capabilities: iCloud, Push Notifications, App Groups, HealthKit, Sign in with Apple. Enable them in Xcode → target → **Signing & Capabilities**.',
            'Networking to plain `http://` is blocked by **App Transport Security** by default. Use HTTPS.',
          ],
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Security angle',
          body: 'Coming from cybersecurity: the model is mandatory code signing + per-app sandbox + entitlement-gated capabilities + user-consented privacy access. Worth reading Apple\'s Platform Security Guide.',
        },
        {
          kind: 'quiz',
          id: 'sandbox-1',
          question: 'Your app crashes the first time it opens the camera. Most likely cause?',
          options: [
            'Missing NSCameraUsageDescription in Info.plist',
            'No Apple Developer account',
            'Camera only works on iPad',
            'You forgot `import Camera`',
          ],
          answer: 0,
          explain: 'iOS terminates apps that access protected resources without a usage description.',
        },
      ],
    },
    {
      id: 'signing',
      title: 'Signing & distribution',
      summary: 'Getting the app onto real devices and in front of your boss.',
      minutes: 5,
      blocks: [
        {
          kind: 'table',
          headers: ['Path', 'Needs', 'Good for'],
          rows: [
            ['Run from Xcode on your device', 'Free Apple ID; builds expire after ~7 days', 'Your own testing'],
            ['TestFlight', 'Paid Developer Program ($99/yr)', 'Demoing to boss & testers'],
            ['App Store', 'Paid program + App Review', 'Public release'],
            ['Enterprise / custom apps', 'Org-level programs', 'Internal company distribution'],
          ],
        },
        {
          kind: 'list',
          items: [
            'All code is **signed**. Xcode\'s "Automatically manage signing" handles certificates and provisioning profiles for you — leave it on.',
            'The **bundle identifier** (e.g. `com.yourname.oti`) is your app\'s permanent ID.',
            'First run on a device: enable **Developer Mode** in Settings → Privacy & Security.',
          ],
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'For your demo',
          body: 'Simplest path: plug in the iPad and run from Xcode. If your boss needs it on their own device, use TestFlight — your company may already have a developer team you can join.',
        },
        {
          kind: 'quiz',
          id: 'signing-1',
          question: 'What\'s the realistic way to get a demo build onto your boss\'s iPad?',
          options: ['Email the .swift files', 'TestFlight', 'AirDrop the Xcode project', 'Safari download link'],
          answer: 1,
          explain: 'TestFlight distributes signed beta builds to invited testers.',
        },
      ],
    },
    {
      id: 'tooling',
      title: 'Tooling',
      summary: 'Xcode, Simulator, Previews, SwiftPM, Instruments.',
      minutes: 5,
      blocks: [
        {
          kind: 'table',
          headers: ['Web tool', 'Apple equivalent'],
          rows: [
            ['VS Code', 'Xcode (you can still edit in other editors)'],
            ['Browser + devtools', 'Simulator + View Debugger'],
            ['Vite HMR / Storybook', 'SwiftUI #Preview canvas'],
            ['npm', 'Swift Package Manager (File → Add Package Dependencies)'],
            ['Chrome Performance tab', 'Instruments'],
            ['Jest / Vitest', 'Swift Testing (`@Test`) / XCTest'],
            ['Prettier', 'swift-format'],
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Swift Testing',
          code: `import Testing
@testable import Oti

@Test func addingTaskIncreasesCount() {
    let store = TaskStore()
    store.add("Write demo")
    #expect(store.tasks.count == 1)
}`,
        },
        {
          kind: 'list',
          items: [
            '⌘R run · ⌘B build · ⌘U test · ⌘. stop · ⇧⌘O open quickly · ⌥⌘↩ toggle preview canvas',
            '⌥-click any symbol for documentation. ⌃⌘-click to jump to definition.',
            'Debug > View Debugging > Capture View Hierarchy is your "Inspect Element".',
          ],
        },
        {
          kind: 'quiz',
          id: 'tooling-1',
          question: 'What\'s the closest equivalent to npm for Swift?',
          options: ['Homebrew', 'CocoaPods only', 'Swift Package Manager', 'Xcode Cloud'],
          answer: 2,
          explain: 'SwiftPM is built into Xcode and the swift toolchain. CocoaPods still exists in older projects but is winding down.',
        },
      ],
    },
    {
      id: 'design',
      title: 'Designing for Apple platforms',
      summary: 'HIG, SF Symbols, and why going native is the cheap path.',
      minutes: 4,
      blocks: [
        {
          kind: 'list',
          items: [
            '**Human Interface Guidelines** (developer.apple.com/design) — skim the sections for iPadOS, navigation, and layout before your Freeform sketches.',
            '**SF Symbols** — thousands of icons that match system text weight. Get the free SF Symbols Mac app to browse them.',
            'Stock components (`List`, `Form`, `NavigationStack`, `TabView`, `.toolbar`, `.sheet`) give you accessibility, Dynamic Type, dark mode, and the current system look for free.',
            'Custom design is usually the **expensive** path on Apple platforms — the opposite of the web.',
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Stock search, toolbar and keyboard shortcuts',
          code: `struct NotesView: View {
    @State private var query = ""
    @State private var notes = ["Groceries", "Demo script"]

    var filtered: [String] {
        query.isEmpty ? notes : notes.filter { $0.contains(query) }
    }

    var body: some View {
        NavigationStack {
            List(filtered, id: \\.self) { Text($0) }
                .navigationTitle("Notes")
                .searchable(text: $query)          // system search bar
                .toolbar {
                    Button("Add", systemImage: "plus") {
                        notes.append("New note")
                    }
                    .keyboardShortcut("n")         // ⌘N with a keyboard
                }
        }
    }
}`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'From sketch to SwiftUI',
          body: 'When sketching, label each region with the stock component it maps to (sidebar → `List`, top bar → `.toolbar`, modal → `.sheet`). If a sketch needs no custom component, it\'s cheap to build.',
        },
        {
          kind: 'quiz',
          id: 'design-1',
          question: 'Using `.font(.body)` instead of `.font(.system(size: 17))` gets you…',
          options: ['Nothing different', 'Dynamic Type scaling for accessibility', 'A custom font', 'Faster rendering'],
          answer: 1,
          explain: 'Semantic text styles scale with the user\'s preferred text size.',
        },
      ],
    },
  ],
}

export const capstoneModule: Module = {
  id: 'capstone',
  title: 'Capstone path',
  blurb: 'Pull it together into a demo-ready app.',
  lessons: [
    {
      id: 'build-plan',
      title: 'Build plan: demo-ready app',
      summary: 'Milestones that exercise every concept in this guide.',
      minutes: 10,
      blocks: [
        {
          kind: 'text',
          body: 'Build a small multiplatform app — a task tracker, reading list, or a mobile view of something from work. Each milestone maps to lessons you\'ve done.',
        },
        {
          kind: 'exercise',
          title: 'Milestone 1 — Model & list',
          steps: [
            '`enum Status: String, Codable, CaseIterable { case todo, doing, done }` and `struct Item: Identifiable, Codable, Hashable` with `var id = UUID()`, `var title: String`, `var status: Status` (Structs, Enums, Protocols).',
            '`@Observable` `ItemStore` with `var items: [Item]` (starting empty), `add(_ title: String)` (new items are `.todo`) and `delete(at offsets: IndexSet)`. Hold it in `@State` at the App level and inject it via `.environment` (Observable).',
            'Render items in a `List` + `ForEach` with swipe-to-delete via `.onDelete` (Navigation).',
          ],
          tests: String.raw`// Paste Status, Item and ItemStore above.
import SwiftUI

do {
    let store = ItemStore()
    assert(store.items.isEmpty, "a new store starts empty")

    store.add("Sketch")
    store.add("Build")
    assert(store.items.map(\.title) == ["Sketch", "Build"])
    assert(store.items.allSatisfy { $0.status == .todo })
    assert(store.items[0].id != store.items[1].id)

    store.delete(at: IndexSet(integer: 0))
    assert(store.items.map(\.title) == ["Build"])

    print("✅ Milestone 1 passed")
}`,
        },
        {
          kind: 'exercise',
          title: 'Milestone 2 — Adaptive navigation',
          steps: [
            'Wrap in `NavigationSplitView` with a sidebar of statuses and a detail editor (Navigation).',
            'Detail view uses `@Bindable` to edit an item with `TextField`, `Picker`, `DatePicker` (State, Observable).',
            'Run on iPhone, iPad and Mac. Fix any layout issues with size classes (One stack).',
          ],
          testNote: 'No test code: this milestone is all layout and navigation, so check it on each device.',
        },
        {
          kind: 'exercise',
          title: 'Milestone 3 — Data & async',
          steps: [
            'Load seed data from a JSON endpoint with `async throws` + `Codable` in `.task` (Concurrency, Errors).',
            'Show a `ProgressView` / `ContentUnavailableView` based on a `LoadState` enum (Enums, Navigation).',
            'Add `save(to url: URL) throws` and `load(from url: URL) throws` to `ItemStore`, and save to a file in the documents directory when `scenePhase` hits `.background` (Lifecycle). SwiftData is a stretch goal beyond this guide.',
          ],
          tests: String.raw`// Paste your Milestone 1 types above, including save(to:) and load(from:).
// Covers persistence only: check loading states in the app.
import Foundation

do {
    let file = URL.temporaryDirectory.appending(path: "items-\(UUID().uuidString).json")

    let writer = ItemStore()
    writer.add("Persist me")

    do {
        try writer.save(to: file)

        let reader = ItemStore()
        try reader.load(from: file)
        assert(reader.items == writer.items, "loaded items should match saved items")
        print("✅ Milestone 3 persistence passed")
    } catch {
        assertionFailure("save or load failed: \(error)")
    }

    assert((try? ItemStore().load(from: file.appendingPathExtension("missing"))) == nil,
           "loading a missing file should throw")
}`,
        },
        {
          kind: 'exercise',
          title: 'Milestone 4 — Polish & ship',
          steps: [
            'SF Symbols, `.searchable`, toolbar actions, and a keyboard shortcut for iPad/Mac (Design).',
            'Write 3 Swift Testing tests for the store (Tooling).',
            'Run on your physical iPad; set up TestFlight if the demo needs to leave your hands (Signing).',
          ],
          testNote: 'No test code: here you write the tests yourself with Swift Testing, which runs in an Xcode project (⌘U), not in a playground.',
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Where to go next',
          body: 'Apple\'s free **SwiftUI Tutorials** and **Develop in Swift** pathway (developer.apple.com) pair well with this guide. WWDC session videos are the best deep dives on any single topic.',
        },
      ],
    },
  ],
}
