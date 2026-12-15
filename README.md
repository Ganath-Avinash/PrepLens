<div align="center">

<img src="docs/banner.svg" alt="PrepLens: watch your code run, one line at a time" width="100%">

# PrepLens

**Watch your code run, one line at a time.**

A browser-based study tool that steps through Python and SQL and shows every variable, function call and row change, so students prepare for exams and coding interviews by seeing code run instead of imagining it.

[![Live demo](https://img.shields.io/badge/Live%20demo-prototype--yourprepbuddy.vercel.app-ffd43b?style=for-the-badge&labelColor=152238)](https://prototype-yourprepbuddy.vercel.app/)

![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-Pyodide-ffd43b?style=flat-square&logo=python&logoColor=black)
![SQLite](https://img.shields.io/badge/SQL-SQLite%20WASM-003b57?style=flat-square&logo=sqlite&logoColor=white)
![Runs in browser](https://img.shields.io/badge/runs%20in-your%20browser-2ea44f?style=flat-square)

[The problem](#the-problem) · [Screenshots](#screenshots) · [Features](#features) · [Plans](#plans) · [How it works](#how-it-works) · [Run locally](#run-it-locally) · [Security](#security) · [Roadmap](#roadmap)

</div>

---

> [!IMPORTANT]
> **If you are here to evaluate PrepLens, try the Pro plan to see every feature and capability.** Open the [live demo](https://prototype-yourprepbuddy.vercel.app/), go to **Sign in**, press **Fill in Pro login**, then open **DSA, Playground** and press **Visualize**. A guided 3-minute walkthrough is in [`docs/DEMO.md`](docs/DEMO.md). Ready-made logins for every plan are listed under [Plans](#plans).

## The problem

Students can read code, but they cannot see it run. To answer "what does this loop print?" or "which rows does this query return?", they hold every variable, call and row in their head. Somewhere in the middle they slip, and the mistake only shows up in the exam or the interview.

PrepLens turns that invisible process into something you can watch, rewind and question.

| Without PrepLens | With PrepLens |
| --- | --- |
| Read the code and guess what happens | Press Visualize and step forward, back or scrub |
| Run it and see only the final answer | See every variable change as it happens |
| Still unsure why a line did what it did | Read or hear a plain-English reason for every step |

## Screenshots

### Landing page
<img src="docs/screenshots/landing.png" alt="PrepLens landing page with a live binary search trace" width="100%">

The landing page includes a live demo you can step through with the arrow keys.

### SQL playground
<img src="docs/screenshots/sql-playground.png" alt="SQL playground on the ORDER BY stage with the Lens helper" width="100%">

A query runs clause by clause (`FROM`, `WHERE`, `SELECT`, `ORDER BY`). Pick a stage to see what that clause did. Rows removed by `WHERE` stay visible and struck through.

### DSA playground
<img src="docs/screenshots/python-playground.png" alt="DSA playground stepping through binary search with lo, mid and hi tagged on the list" width="100%">

Binary search at step 10 of 20. The values `lo`, `mid` and `hi` are tagged on the list, the running line is yellow, and the frames panel shows every local variable.

## Features

### Python and DSA

| Feature | What it does |
| --- | --- |
| Step-by-step playground | Paste any program and press Visualize. Step forward, back or scrub. Every step shows the call stack, locals, objects and printed output. Click a line to jump to the step that runs it. |
| Drawn data structures | Lists appear as boxes with `lo`, `mid`, `hi`, `i` and `j` tagged on the item they point at. Linked lists and binary trees are drawn from the program's own objects. |
| Predict mode | Click the line you think runs next and learn at once whether you were right. |
| Find the bug | Eight short programs, each with one bug. Click the wrong line, then watch it run to see why. |
| Guided lessons | Big-O, binary search, linked lists, recursion, stacks and queues, sorting, hash maps and graph search, each with animations and a quiz. |

### SQL and DBMS

| Feature | What it does |
| --- | --- |
| Clause-by-clause SQL | `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, subqueries, `UNION`, `WITH` and `INSERT` / `UPDATE` / `DELETE` shown as before and after. |
| Animated rows | Dropped rows are struck out and collapse, grouped rows slide into their group, and `ORDER BY` reorders rows in place. |
| Window functions and recursion | Each `PARTITION BY` group gets a colour band, and `WITH RECURSIVE` is shown round by round. |
| Two sample databases | A school and a company database, reset on every run so a `DELETE` never sticks. |
| SQL interview prep | 25 of the most-asked questions (second highest salary, top N per group, duplicates, gaps and islands, running totals, median and more), searchable, each with a solution that opens in the playground. |
| Animated lessons | CRUD, ACID (a bank transfer that crashes halfway), joins, keys, aggregates, normalization and indexes. |

### Learning tools

| Feature | What it does |
| --- | --- |
| Lens, the AI helper | Ask about the step you are on or tap a suggested question. Answers can be read aloud. The API key stays on the server. |
| Read aloud | Natural or slow, using the browser's built-in voices. |
| Revision queue | Quiz questions you miss return after 1, 3 and 7 days until you answer them correctly. |
| Saved runs and share links | Save programs and queries to your account, or share a link that carries the code in the URL. No server is needed. |
| Gallery, streaks and progress | A searchable example gallery, a daily streak and per-user progress. |
| Accessible interface | Light and dark themes (switch with the pull cord), visible keyboard focus, reduced-motion support, a collapsible sidebar with a Ctrl+B shortcut, and a layout that adapts from phone to desktop. |

## Plans

PrepLens has three plans. Each plan includes everything in the one before it.

| | Guest | Account | Pro |
| --- | --- | --- | --- |
| **Price** | $0, no sign-in | $0, free with a sign-in | $3 for the whole year |
| **Lessons and playgrounds** | Core lessons, both playgrounds, School database | Adds the Company database | Adds advanced SQL lessons (window functions, recursion) |
| **Lens AI answers** | 3 a day | 15 a day | Unlimited |
| **Find the bug** | 3 programs | All 8 programs | All 8 programs |
| **SQL interview questions** | First 5 | 15 | All 25 |
| **Predict mode and share links** | No | Yes | Yes |
| **Saved programs and queries** | No | Up to 5 | Unlimited |
| **Revision queue** | No | Yes | Yes |
| **Progress, streaks and scores kept** | Cleared when you leave | Yes | Yes |
| **Python interview library** | No | No | Yes, when it ships |

### Try every plan

This is a prototype, so each plan can be tried without paying. Use these ready-made accounts, or choose **Continue as guest** for the first plan. The sign-in page has buttons that fill in the credentials.

| Plan | Email | Password |
| --- | --- | --- |
| Guest | Press **Continue as guest** | None |
| Account | `student@preplens.demo` | `Student@123` |
| Pro | `pro@preplens.demo` | `ProUser@123` |

Plans and limits are defined in [`src/lib/plans.ts`](src/lib/plans.ts).

## How it works

```mermaid
flowchart LR
  A["You write code"] --> B["The engine runs it<br/>and records every step"]
  B --> C["A list of steps"]
  C --> D["The screen draws<br/>one step at a time"]
  D --> E["Narration, read aloud<br/>and Lens answers"]
  style C fill:#ffd43b,stroke:#152238,color:#152238
```

1. **You write code** in the Monaco editor. A plain text box takes over if Monaco cannot load.
2. **The engine runs it and records everything.**
   - Python: [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly) runs in a Web Worker. A tracer built on `sys.settrace` records one step per line, call and return. Runs stop after 1,000 steps or 8 seconds, so an endless loop cannot freeze the page.
   - SQL: [sql.js](https://sql.js.org) (SQLite compiled to WebAssembly) runs on a fresh in-memory database. The query is split into clauses and a sub-query runs for each stage, so the table after every stage can be shown.
3. **The result is a list of steps.** The screen is a pure function of the step number, which is why back, forward, scrub, autoplay and keyboard control come for free.
4. **The UI draws one step.** Panels show frames, objects, lists, trees, tables and output, with a one-line sentence of narration.
5. **Optionally, Lens explains.** The current step goes to one serverless function, which asks a language model for a short answer. The key never reaches the browser.

### Architecture

```mermaid
flowchart LR
  subgraph Browser
    UI["React UI<br/>pages and panels"]
    Editor["Monaco editor"]
    Player["Step player<br/>(step index)"]
    subgraph Workers["Engines (WebAssembly)"]
      Py["Python engine<br/>Pyodide in a Web Worker<br/>sys.settrace tracer"]
      Sql["SQL engine<br/>sql.js (SQLite)<br/>staged sub-queries"]
    end
    Store[("localStorage<br/>accounts, plans, progress, theme")]
  end
  subgraph Vercel
    Static["Static site<br/>(Vite build)"]
    Fn["/api/explain<br/>serverless function"]
  end
  LLM["LLM provider<br/>Groq, Gemini or Claude"]

  Editor --> UI
  UI -- code --> Py
  UI -- query --> Sql
  Py -- "Trace: steps[]" --> Player
  Sql -- "SqlRun: stages[]" --> Player
  Player --> UI
  UI <--> Store
  Static --> Browser
  UI -- "current step" --> Fn
  Fn --> LLM
```

The UI and the engines meet at [`src/types/trace.ts`](src/types/trace.ts):

- `Trace`: `steps[]`, each with the current line, call stack frames, heap objects and stdout.
- `SqlRun`: `stages[]`, each with the clause, the intermediate table, dropped row indexes and a one-line explanation.

Because both engines end in a list of steps, one player, one set of controls and one narration pattern serve both languages.

### Project layout

```text
api/
  explain.ts               serverless AI explain function
docs/
  DEMO.md                  3-minute demo script
  screenshots/, banner.svg
src/
  App.tsx                  routes (lazy loaded)
  index.css                design tokens (light and dark)
  engine/
    python/                Pyodide worker, tracer.py, narration
    sql/                   sql.js loader, seed data, stage builder
    player/                usePlayer hook and PlayerBar
  components/              panels, editor, scenes, quiz, sky background, pricing
  data/                    lessons, quizzes, examples, bugs, interview questions
  lib/                     auth, plans, theme, share links, speech, AI client
  progress/                streaks, revision queue, saved runs
  pages/                   Landing, auth, app (dashboard, lessons, playgrounds, practice)
```

### Routes

| Path | Page |
| --- | --- |
| `/` | Landing page with pricing |
| `/signin`, `/signup` | Authentication |
| `/app` | Dashboard |
| `/app/dsa/learn`, `/app/dsa/playground`, `/app/dsa/bugs` | Python lessons, playground, Find the bug |
| `/app/dbms/learn`, `/app/dbms/playground`, `/app/dbms/interview` | SQL lessons, playground, interview questions |
| `/app/lessons/:slug` | A single lesson |
| `/app/gallery`, `/app/revision`, `/app/saved`, `/app/interview` | Practice tools |
| `/app/profile` | Profile and plan |

## Run it locally

Requires **Node 20 or newer**.

```bash
git clone https://github.com/Ganath-Avinash/YourPrepBuddy.git
cd YourPrepBuddy
npm install
npm run dev        # http://localhost:5173
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Type-check and build to `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Lint with oxlint |

The first Python run downloads Pyodide (about 10 MB) from a CDN, so it needs an internet connection once. After that the browser caches it. Press **Ctrl+B** (**Cmd+B** on a Mac) to collapse or expand the sidebar.

### Enable the AI helper (optional)

Lens calls `api/explain.ts`, so it needs a server function. Under plain `npm run dev` it reports that it is not switched on. To try it locally, install the [Vercel CLI](https://vercel.com/docs/cli), put one key in `.env.local` and run `vercel dev`. On Vercel, set one of these environment variables and redeploy. The first one that is set is used.

| Variable | Provider |
| --- | --- |
| `LLM_API_KEY` | Any OpenAI-compatible API. Defaults to Groq (free tier). Set `LLM_BASE_URL` and `LLM_MODEL` for others. |
| `GEMINI_API_KEY` | Google Gemini (free tier). |
| `ANTHROPIC_API_KEY` | Anthropic Claude Haiku. |

With none set, everything else still works.

### Deploy

The repository includes `vercel.json` with a single-page-app rewrite that leaves `/api` alone, plus security headers. On Vercel: import the repository, choose the **Vite** preset, set the build command to `npm run build` and the output directory to `dist`, and add an AI key if you want Lens.

## Security

| Area | What is in place |
| --- | --- |
| Secrets | AI keys live only in server environment variables and never reach the browser. |
| Response headers | A strict Content Security Policy, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, a referrer policy, a permissions policy and HSTS, set in `vercel.json`. |
| AI endpoint | POST only, input size caps, a per-visitor rate limit with bounded memory, `no-store` caching. |
| User code | Python runs in a Web Worker with step and time limits. SQL runs on a throwaway in-memory database. Nothing the user writes is executed on the server. |
| Share links | Decoded defensively and size-capped. Code is only ever rendered as text. |
| Redirects | Sign-in redirects accept in-app paths only. |
| Dependencies | `npm audit` reports no known vulnerabilities in production dependencies. |

> [!NOTE]
> Accounts, plans and progress are stored in the browser's `localStorage` with no server, so they do not follow you to another browser or device. Passwords are salted and SHA-256 hashed, which is **not real security**, and plan limits are enforced in the app rather than on a server. To move to a real backend and payments, replace the `api` object in [`src/lib/auth.tsx`](src/lib/auth.tsx). The rest of the app only uses `useAuth()` and `usePlan()`.

## Design

A deep night sky behind frosted-glass panels (with a lighter day sky for the light theme), navy ink, blue for actions, and highlighter yellow reserved for the line that is running now. Schibsted Grotesk is used for the interface and JetBrains Mono for code only, with ligatures off so `<=` reads the way students type it. Design tokens live in [`src/index.css`](src/index.css).

## Roadmap and future work

| Status | Item |
| --- | --- |
| Shipped | Python tracer with frames, objects and drawn data structures |
| Shipped | SQL stage engine, window functions, recursion and animated rows |
| Shipped | Lessons, quizzes, streaks, revision queue, saved runs and example gallery |
| Shipped | Lens AI helper, Find the bug and the SQL interview library |
| Shipped | Guest, Account and Pro plans |
| Next | Python interview library |
| Next | Timed exam mode and a sorting race |
| Later | Graph and heap drawing |
| Later | Java and C++ behind the same step player |
| Later | Real accounts, payments and a teacher dashboard |

### Security: what to improve next

The prototype keeps accounts and plans in the browser, so the following are known limits, listed from most to least valuable.

| Priority | Improvement | Why it matters |
| --- | --- | --- |
| 1 | Count Lens answers on the server (a small key-value store such as Upstash Redis) | The daily limit is currently counted in the browser, and the server rate limit is per instance. A server-side count protects the AI key from abuse. |
| 2 | Real sign-in through a provider such as Supabase or Clerk | Replaces browser-stored passwords with hashed credentials, sessions, email verification and password reset. The app only talks to `useAuth()`, so the swap is contained. |
| 3 | Store the plan on the server and check it in the API | Today anyone can edit local storage to claim Pro. A server-checked plan cannot be faked. |
| 4 | Payments through Stripe or Razorpay, with a webhook that sets the plan | Turns the Pro plan into a real purchase. |
| 5 | Bot protection on the AI endpoint, a monthly spend cap on the provider key, and a check of the security headers on the live deployment | Cheap safeguards against cost abuse. |

### Product: what to build next

- Python interview library with runnable examples of the most-asked patterns.
- Timed exam mode and a sorting race.
- Graph and heap drawing, and a recursion call-tree view.
- Teacher dashboard: class codes, assigned lessons and progress per student.
- More languages (Java, C++) behind the same step player.
- Offline support as an installable app, since the engines already run in the browser.

## Business evaluation

This section is an honest estimate, not a forecast. The figures are assumptions based on typical freemium conversion rates, not measured data from this project.

### Who pays and why

The audience is engineering and computer-science students in India preparing for semester exams and placement interviews. They are a large group (several million), they are price-sensitive, and they already have free alternatives such as YouTube, Python Tutor and online SQL practice sites. PrepLens competes on one thing: showing every step of both Python and SQL in one place, with plain-English explanations.

### Revenue estimate for a single year

The Pro plan costs $3 a year. Payment fees take roughly 3 to 5 percent, and AI costs are small because the helper runs on a free or low-cost model tier.

| Scenario | Registered users in year one | Free to Pro conversion | Paying users | Gross revenue | Rough take-home |
| --- | --- | --- | --- | --- | --- |
| Cautious | 2,000 | 2% | 40 | $120 | about $100 |
| Realistic | 10,000 | 3% | 300 | $900 | about $800 |
| Strong | 50,000 | 4% | 2,000 | $6,000 | about $5,400 |

The cautious case assumes the app is shared within one or two colleges. The realistic case assumes steady word of mouth, college groups and a few social posts. The strong case assumes a placement season in which the tool is picked up widely, which is possible but not something to plan on.

### Honest verdict

- **As a subscription at $3 a year, this is a project, not a business.** Even the strong case earns about $5,000 a year, which does not pay for a person's time. The low price is a good way to prove demand, not to make a living.
- **The product itself is worth more than the price suggests.** It is a complete, working, deployed learning tool with two language engines, a tutor, lessons, interview prep and a plan system. As a portfolio piece, a hackathon entry or the base for a larger product, that is valuable.
- **The realistic route to meaningful revenue is selling to colleges and training institutes.** A licence at roughly $200 to $600 a year per institution, with the teacher dashboard, would mean about 50 colleges for $10,000 to $30,000 a year. That is harder to win (it needs sales effort and a track record) but it is where a tool like this can earn.
- **A middle path is a higher price.** Raising the individual plan to $12 to $20 a year, with a larger paid feature set (full interview libraries, exam mode, saved history), would lift the realistic case to $4,000 to $10,000 a year before costs.

### What the project is worth today

| Aspect | Assessment |
| --- | --- |
| Technical value | High for a student project: in-browser Python and SQL tracing, a step player shared by both engines, and a clean architecture. |
| Market value as a startup today | Low to modest. It has no users yet, no backend and no revenue, and the free alternatives are strong. |
| Best near-term use | A hackathon and portfolio showcase, a free tool shared with classmates to gather real usage, and the starting point for a college licensing pilot. |
| Biggest risk | Competing with free tools on price. Differentiation has to come from the depth of explanation and the interview library, not from the price. |

## Team

Built by **Ganath Avinash G R** and **Mithra H** for the iQOO Hackathon, December 2026.

&copy; 2026 PrepLens. All rights reserved.
