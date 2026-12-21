```text
  ███████╗██╗    ██╗██╗███████╗████████╗
  ██╔════╝██║    ██║██║██╔════╝╚══██╔══╝
  ███████╗██║ █╗ ██║██║█████╗     ██║
  ╚════██║██║███╗██║██║██╔══╝     ██║
  ███████║╚███╔███╔╝██║██║        ██║
  ╚══════╝ ╚══╝╚══╝ ╚═╝╚═╝        ╚═╝
          f o r   U I   E n g i n e e r s
```

> An interactive guide to **Swift**, **SwiftUI** and **Apple's platform model**, written for someone who already knows TypeScript and React. Language lessons also show the Go equivalent.

```text
  const name: string | null = null      ──▶      let name: String? = nil
  useState(0)                           ──▶      @State private var count = 0
  <Card />                              ──▶      CardView()
```

---

## 🗺️ The journey

```text
  ┌───────────┐     ┌───────────┐     ┌───────────┐     ┌───────────┐     ┌───────────┐
  │    M1     │     │    M2     │     │    M3     │     │    M4     │     │    M5     │
  │   Swift   │ ──▶ │Concurrency│ ──▶ │  SwiftUI  │ ──▶ │ Platform  │ ──▶ │ Capstone  │
  │10 lessons │     │ 7 lessons │     │ 5 lessons │     │ 6 lessons │     │ 1 lesson  │
  └───────────┘     └───────────┘     └───────────┘     └───────────┘     └───────────┘
```

| | Module | You'll cover |
|---|---|---|
| **M1** | Swift, the language | Types, control flow, functions, optionals, structs vs classes, enums, errors, protocols, closures |
| **M2** | Concurrency | Event loop vs thread pool, `async`/`await`, structured concurrency & cancellation, actors, `Sendable`, `AsyncStream`, concurrency in SwiftUI |
| **M3** | SwiftUI, the UI model | Views, `@State` & `@Binding`, `@Observable`, layout, lists & navigation |
| **M4** | Apple's platform model | App lifecycle, sandbox, signing, tooling, design |
| **M5** | Capstone path | A build plan for a demo-ready app |

## 🚀 Run it

```bash
git clone https://github.com/dinhtq/swift-learning-app.git
cd swift-learning-app
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build for production |
| `npm run preview` | Serve the production build |
| `npm run lint` | Lint with oxlint |

## ✨ What's inside

- 🔀 **Swift ↔ TS/React** code comparisons, side by side
- 🧠 **Quick checks** with explanations
- 🛠️ **"Try it in Xcode"** exercises
- 📈 **Progress tracking**, saved in `localStorage`
- 🧭 **Collapsible sidebar** that keeps your place in the syllabus
- 🎮 **Tactical menu UI**: rank and XP, mission complete moments, optional menu sounds
- ⌨️ **Keyboard first**: arrows and `↵` on Mission Select, `Esc` to go back, `←` / `→` between lessons

```text
   expanded                          collapsed
  ┌──────────────────┬────────┐     ┌──────┬───────────────────┐
  │ « Collapse       │        │     │  »   │                   │
  │ 1. SWIFT     2/9 │        │     │  3   │                   │
  │  ✓ Start here    │ lesson │     │  ▲   │      lesson       │
  │  ✓ Constants     │        │ ──▶ │ (1)  │                   │
  │  ● Optionals     │        │     │ (2)  │                   │
  │  ○ Structs       │        │     │ [3]  │                   │
  │  ○ Enums         │        │     │  ▼   │                   │
  └──────────────────┴────────┘     └──────┴───────────────────┘
```

## 🧭 Architecture

A bare link opens the **Home hub** (`#/home`) for new visitors: what the project is, the end goal, how the sections fit together and your progress. Anyone with saved progress opens on **Mission Select** instead. Missions are the spine; the Field Manual (lessons), Drills (cards) and Briefing Room hang off them.

```text
  src/
  ├── router.ts            every screen as a Route union, parsed from the hash
  ├── stats.ts / rank.ts   numbers, XP and level, derived from progress (pure)
  ├── theme/tokens.css     all colours, type and sizes: restyle here
  ├── shell/               rail, page header, hint bar, HUD frame, icons
  │   └── sections.ts      rail entries: add a section here
  ├── features/
  │   ├── hub/             Home hub: pitch, objective, how it works, progress
  │   ├── missions/        Mission Select, Briefing, Mission Complete
  │   │   └── meta.ts      phases, codenames, icons (kept apart from content)
  │   ├── manual/          Field Manual (lessons)
  │   └── briefing-room/   persona, bets, loop, rules
  ├── sound/sfx.ts         Web Audio menu sounds, muted by default
  └── hooks/useKeys.ts     keyboard bindings and grid navigation
```

- **New screen:** add a case to `Route` in `router.ts`, render it in `App.tsx`, and (optionally) a rail entry in `shell/sections.ts`.
- **New mission:** add it to `content/build.ts`; give it a phase, codename and icon in `features/missions/meta.ts` (it still shows up without one).
- **Nothing is locked.** Missions past the one you're on just look classified.
- Progress shape is unchanged, so Supabase sync and saved progress keep working.

## 📝 Editing content

All lessons are plain data in `src/content/`:

```text
  src/content/
  ├── types.ts       block and lesson types
  ├── index.ts       module order
  ├── swift.ts       M1 · Swift, the language
  ├── concurrency.ts M2 · Concurrency
  ├── swiftui.ts     M3 · SwiftUI
  └── platform.ts    M4 + M5 · platform model and capstone
```

Each lesson is a list of blocks: `text`, `list`, `code`, `compare`, `callout`, `table`, `quiz`, `exercise`. See `src/content/types.ts`. Inline text supports `**bold**`, `` `code` `` and `[links](url)`.

To add a lesson, append an object to a module's `lessons` array. It appears in the sidebar automatically.
