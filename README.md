<div align="center">

<img src="docs/banner.svg" alt="YourPrepBuddy: watch your code run, one line at a time" width="100%">

<br>

# YourPrepBuddy

### Stop running code in your head. Watch it run.

A browser-based study tool that steps through **Python** and **SQL** one line at a time, so students can *see* every variable, function call and row change while they prepare for exams and coding interviews.

<br>

[![Open the live demo](https://img.shields.io/badge/%E2%96%B6%20Open%20the%20live%20demo-prototype--yourprepbuddy.vercel.app-ffd43b?style=for-the-badge&labelColor=152238)](https://prototype-yourprepbuddy.vercel.app/)

![React](https://img.shields.io/badge/React-19-149eca?style=flat-square&logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?style=flat-square&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?style=flat-square&logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8?style=flat-square&logo=tailwindcss&logoColor=white)
![Python](https://img.shields.io/badge/Python-Pyodide-ffd43b?style=flat-square&logo=python&logoColor=black)
![SQLite](https://img.shields.io/badge/SQL-SQLite%20WASM-003b57?style=flat-square&logo=sqlite&logoColor=white)
![No install](https://img.shields.io/badge/runs%20in-your%20browser-2ea44f?style=flat-square)
![Built for](https://img.shields.io/badge/built%20for-iQOO%20Hackathon%202026-152238?style=flat-square)

<br>

[**The idea**](#the-idea) &nbsp;•&nbsp; [**See it**](#see-it) &nbsp;•&nbsp; [**Features**](#features) &nbsp;•&nbsp; [**Plans**](#plans) &nbsp;•&nbsp; [**How it works**](#how-it-works) &nbsp;•&nbsp; [**Run it**](#run-it-locally) &nbsp;•&nbsp; [**Roadmap**](#roadmap)

</div>

<br>

> [!TIP]
> **Judges and reviewers: try it in 30 seconds.** Open the [live demo](https://prototype-yourprepbuddy.vercel.app/), press **Continue as guest**, go to **DSA → Playground**, load *Binary search* and press **Visualize**. Then use the arrow keys.
> A guided 3-minute walkthrough is in [`docs/DEMO.md`](docs/DEMO.md).

<br>

## The idea

Students can *read* code, but they cannot *see* it run. To answer "what does this loop print?" or "which rows does this query return?", they hold every variable, call and row in their head. Somewhere in the middle they slip, and the mistake only shows up in the exam or the interview.

YourPrepBuddy turns that invisible process into something you can watch, rewind and question.

```text
  Without it                                With YourPrepBuddy
  ─────────────────────────────────────     ─────────────────────────────────────
  read the code                             press Visualize
  guess what happens                        step forward, back, or scrub
  run it, see only the final answer         see every variable change as it happens
  still not sure why                        hear or read why, in plain English
```

<p align="center">
<b>🐍 Python</b>: call stack, variables, lists, linked lists and trees, drawn live<br>
<b>🗄️ SQL</b>: the table after every clause, with removed rows struck through<br>
<b>💬 Plain English</b>: every step explained, read aloud, with an AI tutor on call
</p>

<br>

## See it

<div align="center">

### The landing page, with a live demo you can step through
<img src="docs/screenshots/landing.png" alt="YourPrepBuddy landing page with a binary search trace demo" width="92%">

<br><br>

### SQL playground: a query running clause by clause
<img src="docs/screenshots/sql-playground.png" alt="SQL playground on the ORDER BY stage with the Prep Buddy helper" width="92%">

<sub>The query runs <b>FROM → WHERE → SELECT → ORDER BY</b>. Pick a stage and the table shows exactly what that clause did. Rows removed by <code>WHERE</code> stay visible and struck through.</sub>

<br><br>

### DSA playground: Python, one step at a time
<img src="docs/screenshots/python-playground.png" alt="DSA playground stepping through binary search with lo, mid and hi tagged on the list" width="92%">

<sub>Binary search at step 10 of 20. <code>lo</code>, <code>mid</code> and <code>hi</code> are tagged on the list, the running line is yellow, and the frames panel shows every local variable.</sub>

</div>

<br>

## Features

<details open>
<summary><b>🐍 &nbsp;Python and DSA</b></summary>
<br>

- **Step-by-step playground.** Paste any program, press Visualize, then step forward, back or scrub. Each step shows the call stack, locals, objects and printed output. Click a line to jump to the step that runs it.
- **Data structures, drawn for you.** Lists appear as boxes with `lo`, `mid`, `hi`, `i` and `j` tagged on the item they point at. Linked lists and binary trees are drawn from the program's own objects.
- **Predict mode.** Click the line you think runs next. You are told right or wrong, then the program moves on.
- **Find the bug.** Eight short programs, each with one bug. Click the wrong line, then *Watch it run* to see why.
- **Guided lessons.** Big-O, binary search, linked lists, recursion, stacks and queues, sorting, hash maps and graph search, each with animations and a quiz.

</details>

<details open>
<summary><b>🗄️ &nbsp;SQL and DBMS</b></summary>
<br>

- **Clause-by-clause SQL.** `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, subqueries, `UNION`, `WITH` and `INSERT` / `UPDATE` / `DELETE` shown as before and after.
- **Animated rows.** Dropped rows are struck out and collapse, grouped rows slide into their group, and `ORDER BY` reorders them in place.
- **Window functions and recursion.** Each `PARTITION BY` group gets its own colour band, and `WITH RECURSIVE` is shown round by round.
- **Two sample databases.** A school and a company, reset on every run so a `DELETE` never sticks.
- **SQL interview prep.** 25 of the most-asked questions (second highest salary, top N per group, duplicates, gaps and islands, running totals, median and more), searchable, each with a solution that opens in the playground.
- **Animated lessons.** CRUD, ACID (a bank transfer that crashes halfway), joins, keys, aggregates, normalization and indexes.

</details>

<details open>
<summary><b>🧠 &nbsp;Learning that sticks</b></summary>
<br>

- **Prep Buddy, your AI helper.** Ask about the step you are on, or tap a suggested question. Answers can be read aloud. The key stays on the server.
- **Read aloud.** Natural or slow, using the browser's built-in voices.
- **Revision queue.** Quiz questions you miss come back after 1, 3 and 7 days until you get them right.
- **Saved runs and share links.** Save programs and queries to your account, or share a link that carries the code in the URL. No server needed.
- **Example gallery** with search, **streaks** and **progress** per user.
- **Looks good everywhere.** Light and dark themes (switch with the pull cord), keyboard focus, reduced-motion support, and a layout that adapts from phone to desktop.

</details>

<br>

## Plans

Three ways in, from "no sign-in at all" to "everything, with no limits". Each plan includes everything in the one before it.

```mermaid
flowchart LR
  G["<b>GUEST</b><br/><b>$0</b><br/>no sign-in<br/><br/>Every lesson and playground<br/>Read aloud and share links<br/>3 Find the bug programs<br/>3 Prep Buddy answers a day<br/>First 5 SQL interview questions"]
  A["<b>ACCOUNT</b><br/><b>$0</b><br/>free with a sign-in<br/><br/>Progress, streaks and scores kept<br/>Revision queue<br/>5 saved programs and queries<br/>All 8 Find the bug programs<br/>15 Prep Buddy answers a day<br/>15 SQL interview questions"]
  P["<b>PRO</b><br/><b>$3</b><br/>for the whole year<br/><br/>Unlimited Prep Buddy answers<br/>Unlimited saved runs<br/>All 25 SQL interview questions<br/>Python interview library<br/>Early access to new modes"]
  G ==> A ==> P
  classDef guest fill:#eef2ff,stroke:#6366f1,color:#152238
  classDef acct fill:#e0f2fe,stroke:#0284c7,color:#152238
  classDef pro fill:#ffd43b,stroke:#152238,stroke-width:3px,color:#152238
  class G guest
  class A acct
  class P pro
```

> [!NOTE]
> **This is a prototype, so every plan can be tried without paying.** Use these ready-made accounts, or press **Continue as guest** for the first plan.
>
> - **Account plan:** `student@prepbuddy.demo` with password `Student@123`
> - **Pro plan:** `pro@prepbuddy.demo` with password `ProUser@123`
>
> The landing page has the same pricing section, and the sign-in page has one-tap buttons that fill these in. Plans and limits live in [`src/lib/plans.ts`](src/lib/plans.ts).

<br>

## How it works

```mermaid
flowchart LR
  A["✍️ You write code"] --> B["⚙️ The engine runs it<br/>and records every step"]
  B --> C["📋 A list of steps"]
  C --> D["🖥️ The screen draws<br/>one step at a time"]
  D --> E["💬 Narration, read aloud<br/>and Prep Buddy"]
  style C fill:#ffd43b,stroke:#152238,color:#152238
```

1. **You write code** in the Monaco editor (a plain text box takes over if it cannot load).
2. **The engine runs it and records everything.**
   - *Python:* [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly) runs in a Web Worker. A tracer built on `sys.settrace` records one step per line, call and return. Runs stop after 1,000 steps or 8 seconds, so an endless loop cannot freeze the page.
   - *SQL:* [sql.js](https://sql.js.org) (SQLite compiled to WebAssembly) runs on a fresh in-memory database. The query is split into clauses and a sub-query runs for each stage, so the table after every stage can be shown.
3. **The result is a list of steps.** The screen is a pure function of the step number, which is why back, forward, scrub, autoplay and keyboard control all come for free.
4. **The UI draws one step.** Panels show frames, objects, lists, trees, tables and output, with a one-line sentence of narration.
5. **Optionally, Prep Buddy explains.** The current step goes to one serverless function, which asks a model for a short answer. The key never reaches the browser.

<details>
<summary><b>🏗️ &nbsp;Architecture diagram</b></summary>
<br>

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

- **`Trace`**: `steps[]`, each with the current line, call stack frames, heap objects and stdout.
- **`SqlRun`**: `stages[]`, each with the clause, the intermediate table, dropped row indexes and a one-line explanation.

Because both engines end in a list of steps, one player, one set of controls and one narration pattern serve both languages.

</details>

<details>
<summary><b>📁 &nbsp;Project layout and routes</b></summary>
<br>

```text
api/
  explain.ts               serverless AI explain function
docs/
  DEMO.md                  3-minute demo script
  screenshots/, banner.svg
src/
  App.tsx                  routes (lazy loaded)
  index.css                design tokens (light + dark)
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

- `/` Landing, with pricing
- `/signin`, `/signup` Authentication
- `/app` Dashboard
- `/app/dsa/learn`, `/app/dsa/playground`, `/app/dsa/bugs` Python lessons, playground, Find the bug
- `/app/dbms/learn`, `/app/dbms/playground`, `/app/dbms/interview` SQL lessons, playground, interview questions
- `/app/lessons/:slug` A lesson
- `/app/gallery`, `/app/revision`, `/app/saved`, `/app/interview` Practice tools
- `/app/profile` Profile and plan

</details>

<br>

## Run it locally

Requires **Node 20 or newer**.

```bash
git clone https://github.com/Ganath-Avinash/YourPrepBuddy.git
cd YourPrepBuddy
npm install
npm run dev        # http://localhost:5173
```

`npm run build` type-checks and builds to `dist/`, `npm run preview` serves that build, and `npm run lint` runs oxlint. The first Python run downloads Pyodide (about 10 MB) from a CDN, so it needs an internet connection once. After that the browser caches it.

<details>
<summary><b>🤖 &nbsp;Turning on the AI helper (optional)</b></summary>
<br>

Prep Buddy calls `api/explain.ts`, so it needs a server function. Under plain `npm run dev` it says it is not switched on. To try it locally, install the [Vercel CLI](https://vercel.com/docs/cli), put one key in `.env.local` and run `vercel dev`. On Vercel, set one of these environment variables and redeploy. The first one set is used:

- `LLM_API_KEY`: any OpenAI-compatible API. Defaults to Groq (free tier). Set `LLM_BASE_URL` and `LLM_MODEL` for others.
- `GEMINI_API_KEY`: Google Gemini (free tier).
- `ANTHROPIC_API_KEY`: Anthropic Claude Haiku.

With none set, everything else still works. Keys stay on the server, and the function caps input size and requests per minute.

</details>

<details>
<summary><b>🚀 &nbsp;Deploying</b></summary>
<br>

The repo includes `vercel.json` (a single-page-app rewrite that leaves `/api` alone). On Vercel: import the repo, choose the **Vite** preset, build command `npm run build`, output directory `dist`, and add an AI key if you want Prep Buddy.

</details>

<details>
<summary><b>🔐 &nbsp;About accounts and plans in this prototype</b></summary>
<br>

Accounts, plans and progress are stored in this browser's `localStorage` only, with no server, so they do not follow you to another browser or device. Passwords are salted and SHA-256 hashed, which is **not real security**. Plan limits are enforced in the app, not on a server. To move to a real backend and payments, replace the `api` object in [`src/lib/auth.tsx`](src/lib/auth.tsx); the rest of the app only talks to `useAuth()` and `usePlan()`.

</details>

<br>

## Design

A deep night sky behind frosted-glass panels (with a lighter day sky for the light theme), navy ink, blue for actions, and **highlighter yellow reserved for the line that is running now**. Schibsted Grotesk for the interface, JetBrains Mono for code only, with ligatures off so `<=` reads the way students type it. Tokens live in [`src/index.css`](src/index.css).

<br>

## Roadmap

```mermaid
flowchart LR
  subgraph Shipped
    direction TB
    S1["Python tracer and drawing"]
    S2["SQL stages, windows, recursion"]
    S3["Lessons, quizzes, streaks"]
    S4["Prep Buddy AI helper"]
    S5["Find the bug, gallery, revision, saved runs"]
    S6["SQL interview library"]
    S7["Guest, Account and Pro plans"]
  end
  subgraph Next
    direction TB
    N1["Python interview library"]
    N2["Timed exam mode"]
    N3["Sorting race"]
  end
  subgraph Later
    direction TB
    L1["Graph and heap drawing"]
    L2["Java and C++ in the same player"]
    L3["Real accounts, payments and a teacher dashboard"]
  end
  Shipped --> Next --> Later
```

<br>

## Team

<div align="center">

**Built by Ganath Avinash G R and Mithra H** for the iQOO Hackathon, December 2026.

<sub>© 2026 YourPrepBuddy. All rights reserved.</sub>

</div>
