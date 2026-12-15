# YourPrepBuddy

Watch your code run, one line at a time.

YourPrepBuddy is a browser-based study tool for students preparing for exams and coding interviews. You step through **Python** and **SQL** and see every variable, every function call and every row change, instead of running the code in your head.

- **Python visualizer**: paste any program, press Visualize, then step forward and back through it. Frames, heap objects and output are drawn at every step.
- **SQL visualizer**: run a query on a sample school database and see the table after each clause, in the order SQL really executes it (FROM, WHERE, GROUP BY, SELECT, ORDER BY). Dropped rows stay visible, struck through.
- **Guided lessons**: short explainers wrapped around the visualizers (binary search, linked lists, recursion, WHERE, joins, GROUP BY).
- **AI tutor** (planned): explains the current step in plain words, grounded in the real trace.

> Built for the iQOO hackathon, December 2026.

## Status

| Area | State |
| --- | --- |
| Landing page | Done, with a live binary-search trace and an interactive SQL stage demo |
| Sign in / sign up | Done, client-side only (mock auth in `localStorage`), plus guest mode |
| App shell, dashboard, lessons, profile | Done, lesson progress saved per user |
| Python engine (Pyodide + `sys.settrace` in a Web Worker) | Placeholder screen, engine not wired yet |
| SQL engine (sql.js, staged sub-queries) | Placeholder screen, engine not wired yet |
| Monaco editor | Placeholder `<textarea>` for now |
| AI tutor | Placeholder panel |

## Run it locally

Needs Node 20 or newer.

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check and production build into dist/
npm run lint     # oxlint
```

## Tech stack

React 19, TypeScript, Vite, Tailwind CSS v4, React Router, lucide-react icons. Planned: Monaco, Pyodide, sql.js.

## Project layout

```
src/
  App.tsx                 routes
  index.css               design tokens (light + dark) and base styles
  lib/
    auth.tsx              mock auth: sign up, sign in, guest, profile updates
    theme.tsx             light/dark theme, saved in localStorage
    progress.ts           lesson completion per user
  types/trace.ts          shared contracts: Trace / TraceStep (Python), SqlRun / SqlStage (SQL)
  data/
    lessons.ts            lesson catalogue and starter code
    demo.ts               hand-written traces used by the landing page
  components/
    TraceDemo.tsx         step-through demo (code + array + variables + controls)
    SqlStagesDemo.tsx     clickable SQL execution stages
    CodeLines.tsx         read-only code listing with the running line highlighted
    Brand.tsx, ui.ts      logo, theme toggle, shared button and field classes
  pages/
    Landing.tsx
    auth/                 SignIn, SignUp, shared fields and validation
    app/                  AppShell, Dashboard, PythonVisualizer, SqlVisualizer,
                          Lessons, LessonView, Profile
    NotFound.tsx
```

## Routes

| Path | Page | Needs sign-in |
| --- | --- | --- |
| `/` | Landing | No |
| `/signin`, `/signup` | Auth forms | No |
| `/app` | Dashboard | Yes (guest allowed) |
| `/app/python` | Python visualizer (`?lesson=<slug>` preloads code) | Yes |
| `/app/sql` | SQL visualizer (`?lesson=<slug>` preloads query) | Yes |
| `/app/lessons`, `/app/lessons/:slug` | Lesson list and lesson | Yes |
| `/app/profile` | Profile | Yes |

## Design

- **Palette**: cool graph-paper background (`--paper`), deep navy ink, a trace blue for actions, and highlighter yellow (`--mark`) used only for "the line running now". Green and coral mark SQL rows kept and dropped.
- **Type**: Schibsted Grotesk for the interface, JetBrains Mono only for code (ligatures off, so `<=` reads the way students type it).
- Light and dark themes, visible keyboard focus, reduced motion respected (the hero demo does not autoplay).

## How auth works (for now)

Accounts are stored in `localStorage` under `ypb-users`, with SHA-256 hashed passwords; the session is `ypb-session`. This is a demo, not real security. To move to a real backend, replace the functions in the `api` object in `src/lib/auth.tsx`; the rest of the app only uses `useAuth()`.

## Wiring the engines

The UI and the engines meet at `src/types/trace.ts`:

- The Python worker returns a `Trace` (`steps[]` with line, stack frames, heap objects and stdout). `PythonVisualizer` keeps an index into `steps` for the step controls.
- The SQL engine returns a `SqlRun` (`stages[]`, each with the clause, the intermediate table, the dropped row indexes and a one-line explanation).

## Roadmap

Accounts with a real backend, teacher dashboard, shareable links with code in the URL, an example gallery.
