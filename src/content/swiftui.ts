import type { Module } from './types'

export const swiftuiModule: Module = {
  id: 'swiftui',
  title: 'SwiftUI, the UI model',
  blurb: 'Declarative, state-driven UI. If you know React, you already know the shape of it.',
  lessons: [
    {
      id: 'views',
      title: 'Views & body',
      summary: 'Views are lightweight structs; `body` is your render function.',
      minutes: 6,
      blocks: [
        {
          kind: 'table',
          headers: ['React', 'SwiftUI'],
          rows: [
            ['Function component', '`struct MyView: View` with a `body`'],
            ['`useState`', '`@State`'],
            ['Props', 'Stored properties on the struct'],
            ['Two-way prop', '`@Binding` / `$value`'],
            ['Context / store', '`@Observable` class + `@Environment`'],
            ['Flexbox', '`VStack`, `HStack`, `ZStack`, `Spacer`'],
            ['CSS', 'Chained modifiers'],
            ['`key`', '`Identifiable` / `id:`'],
            ['`useEffect` on mount', '`.task { }` / `.onAppear`'],
          ],
        },
        {
          kind: 'compare',
          swift: `struct Greeting: View {
    let name: String           // a "prop"

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text("Hello, \\(name)")
                .font(.title)
            Text("Welcome back")
                .foregroundStyle(.secondary)
        }
        .padding()
    }
}

#Preview {
    Greeting(name: "Json")
}`,
          ts: `function Greeting({ name }: { name: string }) {
  return (
    <div style={{ display: "flex",
                  flexDirection: "column", gap: 8,
                  padding: 16 }}>
      <h1>Hello, {name}</h1>
      <p style={{ color: "gray" }}>Welcome back</p>
    </div>
  )
}

// Storybook story
export const Default = () => <Greeting name="Json" />`,
          tsLang: 'tsx',
          note: '`some View` means "a specific View type the compiler figures out" — you never write the huge nested type by hand.',
        },
        {
          kind: 'callout',
          tone: 'info',
          title: 'Views are cheap',
          body: 'SwiftUI recreates your view structs constantly and diffs the result. Don\'t do expensive work in `body` or `init` — same advice as React render functions.',
        },
        {
          kind: 'quiz',
          id: 'views-1',
          question: 'Where should you kick off a network request when a view appears?',
          options: ['Inside `body`', 'In the view\'s `init`', 'In a `.task { }` modifier', 'In a `#Preview`'],
          answer: 2,
          explain: '`.task` runs async work when the view appears and automatically cancels it when the view disappears — like `useEffect` with cleanup.',
        },
        {
          kind: 'exercise',
          title: 'First custom view',
          steps: [
            'Create a new iOS App project in Xcode (Interface: SwiftUI).',
            'Make a `ProfileCard` view with `let name: String` and `let title: String`, showing an SF Symbol (`Image(systemName: "person.circle")`), the name and the title.',
            'Add two `#Preview`s with different names. Toggle dark mode in the canvas.',
          ],
          tests: String.raw`// Paste your ProfileCard struct above (without the #Preview blocks).
import SwiftUI

do {
    let card = ProfileCard(name: "Ada", title: "Engineer")
    assert(card.name == "Ada")
    assert(card.title == "Engineer")

    print("✅ First custom view passed (check the layout in the preview)")
}`,
        },
      ],
    },
    {
      id: 'state',
      title: '@State & @Binding',
      summary: 'Local state and passing it down two-way.',
      minutes: 7,
      blocks: [
        {
          kind: 'compare',
          swift: `struct CounterView: View {
    @State private var count = 0

    var body: some View {
        VStack {
            Text("Count: \\(count)")
            Stepper("Adjust", value: $count)
            ResetButton(count: $count)
        }
    }
}

struct ResetButton: View {
    @Binding var count: Int
    var body: some View {
        Button("Reset") { count = 0 }
    }
}`,
          ts: `function CounterView() {
  const [count, setCount] = useState(0)
  return (
    <div>
      <p>Count: {count}</p>
      <Stepper value={count} onChange={setCount} />
      <ResetButton setCount={setCount} />
    </div>
  )
}

function ResetButton({ setCount }:
  { setCount: (n: number) => void }) {
  return <button onClick={() => setCount(0)}>
    Reset</button>
}`,
          tsLang: 'tsx',
          note: '`$count` is a **Binding** — a read/write reference to the state. It replaces the `value` + `onChange` pair.',
        },
        {
          kind: 'list',
          items: [
            '`@State` — owned by this view. Mark it `private`.',
            '`@Binding` — borrowed from a parent, can read and write.',
            'Plain `let` property — read-only input (a prop).',
          ],
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Form controls all take bindings',
          code: `struct SettingsView: View {
    @State private var name = ""
    @State private var notifications = true
    @State private var volume = 0.5
    @State private var theme = "System"
    @State private var reminder = Date.now

    var body: some View {
        Form {                                   // grouped settings-style list
            TextField("Name", text: $name)
            Toggle("Notifications", isOn: $notifications)
            Slider(value: $volume, in: 0...1)
            Picker("Theme", selection: $theme) {
                // ForEach is .map for views; id: \\.self uses the string as its id
                ForEach(["System", "Light", "Dark"], id: \\.self) { Text($0) }
            }
            DatePicker("Reminder", selection: $reminder)
        }
    }
}`,
        },
        {
          kind: 'quiz',
          id: 'state-1',
          question: 'A `TextField` needs to edit a parent\'s `@State var query`. What do you pass?',
          options: ['query', '$query', '@query', '&query'],
          answer: 1,
          explain: 'The `$` prefix produces a `Binding<String>`, which `TextField("Search", text: $query)` expects.',
        },
        {
          kind: 'exercise',
          title: 'Form with bindings',
          steps: [
            'Build a `PreferencesForm` view with `@State` for name (String), notifications (Bool), and volume (Double).',
            'Wire them to `TextField`, `Toggle`, and `Slider` inside a `Form`.',
            'Extract the Toggle into a child view `NotificationToggle` that takes a `@Binding var isOn: Bool`.',
          ],
          tests: String.raw`// Paste PreferencesForm and NotificationToggle above.
import SwiftUI

do {
    var flag = false
    let binding = Binding(get: { flag }, set: { flag = $0 })
    let toggle = NotificationToggle(isOn: binding)

    assert(toggle.isOn == false)
    toggle.isOn = true
    assert(flag, "writing through the @Binding should update the parent's value")

    _ = PreferencesForm()

    print("✅ Form with bindings passed (check the controls in the preview)")
}`,
        },
      ],
    },
    {
      id: 'observable',
      title: '@Observable & @Environment',
      summary: 'Shared app state — your store / context equivalent.',
      minutes: 8,
      blocks: [
        {
          kind: 'compare',
          swift: `struct TaskItem: Identifiable {
    let id = UUID()            // unique id so List can diff rows
    var title: String
}

@Observable
final class TaskStore {        // final = can't be subclassed
    var tasks: [TaskItem] = []
    func add(_ title: String) {
        tasks.append(TaskItem(title: title))
    }
    func remove(_ item: TaskItem) {
        tasks.removeAll { $0.id == item.id }
    }
}

@main
struct MyApp: App {
    @State private var store = TaskStore()
    var body: some Scene {
        WindowGroup {
            TaskListView()
                .environment(store)
        }
    }
}

struct TaskListView: View {
    @Environment(TaskStore.self) private var store
    var body: some View {
        List(store.tasks) { Text($0.title) }
    }
}`,
          ts: `// Zustand-style store
const useTaskStore = create<TaskState>(set => ({
  tasks: [],
  add: (title) => set(s => ({
    tasks: [...s.tasks, { id: crypto.randomUUID(), title }],
  })),
  remove: (id) => set(s => ({
    tasks: s.tasks.filter(t => t.id !== id),
  })),
}))

function App() {
  return <TaskListView />
}

function TaskListView() {
  const tasks = useTaskStore(s => s.tasks)
  return <ul>{tasks.map(t =>
    <li key={t.id}>{t.title}</li>)}</ul>
}`,
          tsLang: 'tsx',
          note: '`@Observable` tracks which properties each view reads and only re-renders those views — like a selector, but automatic.',
        },
        {
          kind: 'callout',
          tone: 'warn',
          title: 'Old vs new API',
          body: 'Tutorials from before 2023 use `ObservableObject`, `@Published`, `@StateObject`, and `@EnvironmentObject`. Prefer the newer `@Observable` macro with `@State` and `@Environment` — less boilerplate, better performance.',
        },
        {
          kind: 'text',
          body: 'To get bindings into an `@Observable` object from the environment, use `@Bindable`: `@Bindable var store = store` inside `body`, then `$store.someField`.',
        },
        {
          kind: 'quiz',
          id: 'observable-1',
          question: 'Which property wrapper should the **owner** of an `@Observable` model use?',
          options: ['@ObservedObject', '@State', '@Binding', '@Published'],
          answer: 1,
          explain: 'With the Observation framework, the view that creates the model holds it in `@State` so it survives view re-creation.',
        },
        {
          kind: 'exercise',
          title: 'Shared store',
          steps: [
            'Define `struct Note: Identifiable` with `let id = UUID()` and `var text: String`.',
            'Create an `@Observable` `NotesStore` with `var notes: [Note]` (starting empty), `add(_ text: String)` and `delete(_ note: Note)`.',
            'Inject it at the `App` level with `.environment(...)`.',
            'Read it in two separate views (a list and a count badge) and confirm both update.',
          ],
          tests: String.raw`// Paste Note and NotesStore above.
import Foundation
import Observation

do {
    let store = NotesStore()
    assert(store.notes.isEmpty, "a new store starts empty")

    store.add("First")
    store.add("Second")
    assert(store.notes.map(\.text) == ["First", "Second"])

    store.delete(store.notes[0])
    assert(store.notes.map(\.text) == ["Second"])

    print("✅ Shared store passed")
}`,
        },
      ],
    },
    {
      id: 'layout',
      title: 'Layout & modifiers',
      summary: 'Stacks, spacing, frames — and why modifier order matters.',
      minutes: 7,
      blocks: [
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Stacks are your flexbox',
          code: `HStack(alignment: .top, spacing: 12) {
    Image(systemName: "star.fill")
    VStack(alignment: .leading) {
        Text("Title").font(.headline)
        Text("Subtitle").font(.subheadline)
    }
    Spacer()                 // pushes content apart (flex: 1)
    Text("3m")
}
.padding()
.frame(maxWidth: .infinity, alignment: .leading)`,
        },
        {
          kind: 'compare',
          swift: `// padding THEN background → blue includes padding
Text("A")
    .padding()
    .background(.blue)

// background THEN padding → blue hugs text only
Text("B")
    .background(.blue)
    .padding()`,
          ts: `/* Rough CSS mental model:
   each modifier wraps the previous view
   in a new box */

<div style={{ background: "blue" }}>
  <div style={{ padding: 16 }}>A</div>
</div>

<div style={{ padding: 16 }}>
  <div style={{ background: "blue" }}>B</div>
</div>`,
          tsLang: 'tsx',
          note: 'Each modifier **wraps** the view in a new view. Read the chain inside-out.',
        },
        {
          kind: 'list',
          items: [
            'Layout is negotiated: parent proposes a size, child picks its size, parent places it.',
            '`.frame(maxWidth: .infinity)` is how you "stretch".',
            'Use semantic fonts (`.title`, `.body`) and colors (`.primary`, `.secondary`) — you get Dynamic Type and dark mode for free.',
            '`ViewThatFits` and `Grid` cover a lot of responsive needs; `GeometryReader` is the escape hatch.',
          ],
        },
        {
          kind: 'quiz',
          id: 'layout-1',
          question: 'How do you push two views to opposite edges of an `HStack`?',
          options: ['.justify(.spaceBetween)', 'Put a `Spacer()` between them', '.alignment(.edges)', 'Use a ZStack'],
          answer: 1,
          explain: '`Spacer` expands to take available space along the stack\'s axis.',
        },
        {
          kind: 'exercise',
          title: 'Recreate a list row',
          steps: [
            'Pick a row from Mail, Messages or Settings and recreate it with stacks.',
            'Swap the order of `.padding()` and `.background()` and compare in the preview.',
            'Set the preview\'s Dynamic Type to a large size and check nothing clips.',
          ],
          testNote: 'No test code: this one is about how it looks, so check it in the preview.',
        },
      ],
    },
    {
      id: 'navigation',
      title: 'Lists & navigation',
      summary: '`List`, `NavigationStack`, and the iPad-friendly `NavigationSplitView`.',
      minutes: 8,
      blocks: [
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Push navigation (iPhone style)',
          code: `struct Contact: Identifiable, Hashable {
    let id = UUID()
    let name: String
}

struct ContactsView: View {
    let contacts: [Contact]

    var body: some View {
        NavigationStack {
            List(contacts) { contact in
                NavigationLink(contact.name, value: contact)
            }
            .navigationTitle("Contacts")
            .navigationDestination(for: Contact.self) { contact in
                Text(contact.name).font(.largeTitle)
            }
        }
    }
}`,
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Swipe-to-delete and loading states',
          code: `enum LoadState { case loading, loaded, failed(String) }

struct ContactListView: View {
    @State private var state = LoadState.loading
    @State private var contacts: [Contact] = []

    var body: some View {
        Group {                       // invisible wrapper for the switch
            switch state {
            case .loading:
                ProgressView()        // system spinner
            case .failed(let message):
                ContentUnavailableView(message, systemImage: "wifi.slash")
            case .loaded:
                List {
                    ForEach(contacts) { Text($0.name) }
                        .onDelete { contacts.remove(atOffsets: $0) }
                }
            }
        }
        .task { await load() }        // runs on appear, cancels on disappear
    }

    func load() async {
        // fetch + decode, then:
        contacts = [Contact(name: "Ada"), Contact(name: "Grace")]
        state = .loaded
    }
}`,
        },
        {
          kind: 'text',
          body: '`.onDelete` attaches to a `ForEach` inside a `List` (not to the `List` itself) and gives you the swiped row offsets.',
        },
        {
          kind: 'code',
          lang: 'swift',
          caption: 'Sidebar + detail (iPad & Mac style) — collapses to a stack on iPhone',
          code: `struct RootView: View {
    @State private var selection: Contact?
    let contacts: [Contact]

    var body: some View {
        NavigationSplitView {
            List(contacts, selection: $selection) { c in
                Text(c.name).tag(c)
            }
            .navigationTitle("Contacts")
        } detail: {
            if let selection {
                Text(selection.name).font(.largeTitle)
            } else {
                ContentUnavailableView("Pick a contact",
                    systemImage: "person.crop.circle")
            }
        }
    }
}`,
        },
        {
          kind: 'callout',
          tone: 'tip',
          title: 'This is your demo-winner',
          body: 'A `NavigationSplitView` app that adapts from iPhone to iPad to Mac with the same code is the most impressive thing to show leadership — it showcases the platform model in one build.',
        },
        {
          kind: 'quiz',
          id: 'nav-1',
          question: 'What does `NavigationSplitView` do on a compact-width iPhone?',
          options: [
            'Shows both columns squeezed',
            'Crashes — it\'s iPad only',
            'Collapses into stack-style push navigation',
            'Shows only the detail',
          ],
          answer: 2,
          explain: 'SwiftUI adapts the split view to a stack in compact width, so one codebase works across devices.',
        },
        {
          kind: 'exercise',
          title: 'Adaptive master–detail',
          steps: [
            'Build the `RootView` above, with a `let sampleContacts: [Contact]` of 10 different names.',
            'Run it on an iPhone simulator, then an iPad simulator. Rotate the iPad.',
            'Add your Mac as a destination (Mac Catalyst or "Designed for iPad") and run it there.',
          ],
          tests: String.raw`// Paste Contact, sampleContacts and RootView above.
import SwiftUI

do {
    assert(sampleContacts.count == 10, "expected 10 contacts")
    assert(Set(sampleContacts.map(\.name)).count == 10, "names should be different")
    assert(Set(sampleContacts.map(\.id)).count == 10, "ids should be unique")

    _ = RootView(contacts: sampleContacts)

    print("✅ Adaptive master–detail passed (check navigation in the simulator)")
}`,
        },
      ],
    },
  ],
}
