# Swift for UI Engineers

An interactive guide to Swift, SwiftUI and Apple's platform model, written for someone who already knows TypeScript and React.

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

## What's inside

- **4 modules, 21 lessons:** Swift the language, SwiftUI, Apple's platform model, and a capstone build plan.
- **Swift ↔ TS/React side-by-side** code comparisons.
- **Quick checks** (quizzes) with explanations, plus **"Try it in Xcode"** exercises.
- **Progress tracking**, saved in `localStorage`.
- Light/dark theme. Use ← / → to move between lessons.

## Editing content

All lessons are plain data in `src/content/`:

| File | Module |
|---|---|
| `swift.ts` | Swift, the language |
| `swiftui.ts` | SwiftUI |
| `platform.ts` | Apple's platform model + capstone |

Each lesson is a list of blocks: `text`, `list`, `code`, `compare`, `callout`, `table`, `quiz`, `exercise`. See `src/content/types.ts`. Inline text supports `**bold**`, `` `code` `` and `[links](url)`.

To add a lesson, append an object to a module's `lessons` array. It appears in the sidebar automatically.
