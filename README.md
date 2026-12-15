<div align="center">

<img src="docs/banner.svg" alt="YourPrepBuddy: watch your code run, one line at a time" width="100%">

<br>

**A browser-based study tool that lets students step through Python and SQL and see every variable, function call and row change, instead of running code in their heads.**

[![Live demo](https://img.shields.io/badge/Live%20demo-prototype--yourprepbuddy.vercel.app-152238?style=for-the-badge&logo=vercel&logoColor=white)](https://prototype-yourprepbuddy.vercel.app/)

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white)
![Pyodide](https://img.shields.io/badge/Python-Pyodide-ffd43b?logo=python&logoColor=black)
![SQLite](https://img.shields.io/badge/SQL-SQLite%20WASM-003b57?logo=sqlite&logoColor=white)

[Problem](#the-problem) · [Solution](#our-solution) · [Why](#why-it-is-needed) · [Features](#features) · [How it works](#how-it-works) · [Architecture](#architecture) · [Run locally](#run-it-locally) · [Roadmap](#roadmap)

</div>

---

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/python-playground.png" alt="Python playground stepping through binary search, with the list drawn and lo, mid and hi tagged"><br><sub><b>Python playground.</b> Binary search: <code>lo</code>, <code>mid</code> and <code>hi</code> are tagged on the list, the running line is yellow, and the frames panel shows every local variable.</sub></td>
    <td width="50%"><img src="docs/screenshots/tree-drawing.png" alt="A binary search tree drawn from the running program"><br><sub><b>Data structures drawn for you.</b> The tree is rebuilt from the program's objects at every step. Linked lists are drawn the same way.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/sql-playground.png" alt="SQL playground showing a query running clause by clause"><br><sub><b>SQL playground.</b> A query runs clause by clause. Rows removed by <code>WHERE</code> stay visible and struck through.</sub></td>
    <td width="50%"><img src="docs/screenshots/acid-lesson.png" alt="ACID lesson with a bank transfer animation"><br><sub><b>Animated lessons.</b> A bank transfer that crashes halfway shows why transactions exist.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/landing.png" alt="Landing page with a live trace demo"><br><sub><b>Landing page</b> with a live, steppable demo.</sub></td>
    <td width="50%"><img src="docs/screenshots/dashboard.png" alt="Dashboard with lesson progress and streak"><br><sub><b>Dashboard.</b> Lesson progress and a practice streak.</sub></td>
  </tr>
</table>

## The problem

Students learning programming and databases can read code, but they cannot *see* it run. To answer "what does this loop print?" or "which rows does this query return?" they have to hold every variable, call and row in their head. Somewhere in the middle they slip, and the mistake only shows up in the exam or the interview.

Tools that help are scattered. Most cover only Python *or* only SQL, many need an install or an account, and almost none explain *why* a step happened, only *what* happened.

## Our solution

YourPrepBuddy runs your code in the browser and shows it **one step at a time**, with everything that changed on screen:

- **Python:** the running line, the call stack, every variable, and lists, linked lists and trees drawn as pictures.
- **SQL:** the table after each clause, with the rows a `WHERE` removed still visible and struck through.
- **Every step in words:** a plain-English sentence for each step, which can be read aloud, plus an optional AI tutor you can ask questions.
- **Lessons and practice:** 19 short animated lessons with quizzes, and a predict mode where you guess the next line before it runs.

It needs no install and no account, and it works on a phone.

## Deployed link

**Live app: <https://prototype-yourprepbuddy.vercel.app/>**

Open it, choose **Continue as guest**, then try **DSA, Playground** and press **Visualize**. A 3-minute walkthrough is in [`docs/DEMO.md`](docs/DEMO.md).

## Why it is needed

Seeing a program run is the fastest way to understand it, but only the best teachers can draw every step by hand, and nobody can do it for every student's own code. This tool does it automatically, for any program, any time. That turns debugging, exam revision and interview practice from guessing into checking, and it gives learners instant feedback without waiting for a teacher.

Built for the **iQOO hackathon (December 2026)**.

## Features

| Feature | What you get |
| --- | --- |
| **Python playground** | Paste any program, press Visualize, then step forward, back or scrub. Every step shows the call stack, local variables, objects and printed output. Click a line to jump to the step that runs it. |
| **Lists, linked lists and trees, drawn** | Lists are shown as boxes with `lo`, `mid`, `hi`, `i`, `j` tagged on the item they point at. Linked lists and binary trees are drawn from the program's objects as it runs. |
| **SQL playground** | Run queries on a sample school or company database and watch each clause work: `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING`, `SELECT`, `ORDER BY`, subqueries, `UNION`, `WITH`, and `INSERT` / `UPDATE` / `DELETE` as before-and-after. Rows are animated between stages: dropped rows are struck out and collapse, grouped rows slide into their group, and `ORDER BY` reorders them in place. Window functions get their own stage with each `PARTITION BY` group as a colour band, and `WITH RECURSIVE` is shown round by round. |
| **SQL interview prep** | 25 of the most-asked SQL interview questions (second highest salary, top N per group, duplicates, gaps and islands, pivot with `CASE`, median, running totals and more), searchable by topic. Each has its tables, a "try it yourself" starter and a solution that opens in the playground to step through. |
| **Plain-English explanations** | Every step has a sentence saying what just happened. Turn on **Read aloud** to hear it, at a natural or slow pace. |
| **Predict mode** | Click the line you think runs next. You are told right or wrong, then the program moves on. |
| **AI tutor (optional)** | "Explain this step" answers in its own words and takes a typed question. Switches off cleanly when no key is configured. |
| **Guided lessons** | 19 lessons with animations and quizzes. DSA: Big-O, binary search, linked lists, recursion, stacks and queues, sorting, merge sort, hash maps, graph search. DBMS: CRUD, ACID, filtering, joins, `GROUP BY`, keys, aggregates, subqueries, normalization, indexes. |
| **Share links** | The code travels in the URL, so a link opens exactly your program. No server, no account. |
| **Progress and streaks** | Lesson completion, a daily practice streak and weekly activity, saved per user in the browser. |
| **Accounts or guest mode** | Sign up, sign in, or continue as a guest. Accounts and progress live in this browser's `localStorage` only (no server), so they do not sync across browsers or devices. |
| **Accessible and responsive** | Light and dark themes, visible keyboard focus, reduced-motion support, works on phones. |

## How it works

1. **You write code.** The Monaco editor gives syntax colours and auto-indent. A plain text box takes over if Monaco cannot load.
2. **The engine runs it and records everything.**
   - *Python:* [Pyodide](https://pyodide.org) (CPython compiled to WebAssembly) runs in a Web Worker. A tracer built on `sys.settrace` records one step per line, call and return, with the stack, locals, objects and output. Runs stop after 1,000 steps or 8 seconds, so an endless loop cannot freeze the page.
   - *SQL:* [sql.js](https://sql.js.org) (SQLite compiled to WebAssembly) runs on a fresh in-memory database every time. The query is split into clauses and a sub-query is run for each stage, so the table after every stage can be shown.
3. **The result is a list of steps.** The screen is a pure function of the step number, which is why back, forward, scrub, autoplay and keyboard control all come for free.
4. **The UI draws one step.** Panels show frames, objects, lists, trees, tables and output. A short sentence narrates the step and can be read aloud with the browser's built-in voices.
5. **Optionally, the AI tutor explains.** The current step goes to one serverless function, which asks a model for a short explanation. The key never reaches the browser.

## Architecture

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
    Store[("localStorage<br/>accounts, progress, theme")]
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

### Project layout

```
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
  components/              panels, editor, scenes, quiz, read-aloud, share
  data/                    lessons, quiz content, example programs and queries
  lib/                     auth (mock), theme, progress, share links, speech, AI client
  progress/                streak and progress store
  pages/                   Landing, auth, app (dashboard, lessons, playgrounds, profile)
```

### Routes

| Path | Page | Sign-in |
| --- | --- | --- |
| `/` | Landing | No |
| `/signin`, `/signup` | Auth | No |
| `/app` | Dashboard | Yes (guest ok) |
| `/app/dsa/learn`, `/app/dbms/learn` | Lesson lists | Yes |
| `/app/dsa/playground`, `/app/dbms/playground` | Playgrounds (`?lesson=<slug>` or `?code=<shared>` preloads code) | Yes |
| `/app/lessons/:slug` | A lesson | Yes |
| `/app/profile` | Profile | Yes |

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

The first Python run downloads Pyodide (about 10 MB) from a CDN, so it needs an internet connection once. After that the browser caches it.

**The AI box needs a server function**, so it shows "not switched on" under plain `npm run dev`. To try it locally, install the [Vercel CLI](https://vercel.com/docs/cli), put one key in a `.env.local` file (see below) and run `vercel dev` instead.

## AI explanations (optional)

The "Explain this step" box calls `api/explain.ts`. Set one of these environment variables in Vercel (Settings, Environment Variables, then redeploy). The first one that is set is used:

| Variable | Provider |
| --- | --- |
| `LLM_API_KEY` | Any OpenAI-compatible API. Defaults to Groq (free tier). Set `LLM_BASE_URL` and `LLM_MODEL` for others, for example xAI. |
| `GEMINI_API_KEY` | Google Gemini (free tier). The model is picked from the live model list. |
| `ANTHROPIC_API_KEY` | Anthropic Claude Haiku. |

With none set, the box says AI explanations are not switched on, and everything else works. Keys stay on the server. The function caps input size and requests per minute.

## Design

Cool graph-paper background, navy ink, blue for actions, and **highlighter yellow reserved for the line that is running now**. Schibsted Grotesk for the interface, JetBrains Mono for code only (ligatures off, so `<=` reads the way students type it). Tokens live in [`src/index.css`](src/index.css); dark mode swaps the variables.

## Authentication (demo)

Accounts and progress are stored in this browser's `localStorage` only (no server). They do not sync across browsers or devices. Passwords are SHA-256 hashed, which is **not real security**. To move to a backend, replace the `api` object in [`src/lib/auth.tsx`](src/lib/auth.tsx); the rest of the app only uses `useAuth()`.

## Deploy

The repo includes `vercel.json` (SPA rewrite that leaves `/api` alone). On Vercel: import the repo, framework preset **Vite**, build command `npm run build`, output directory `dist`. Add an AI key if you want the AI tutor.

## Roadmap

**Shipped**
- [x] Landing page, accounts and guest mode, app shell
- [x] Python tracer with frames, objects and output
- [x] Linked list, tree and list drawing
- [x] SQL stage engine (`JOIN`, `GROUP BY`, `HAVING`, subqueries, `UNION`, `WITH`, `INSERT` / `UPDATE` / `DELETE`)
- [x] Monaco editor, share links, predict mode, read-aloud
- [x] AI explanations with a graceful fallback
- [x] 19 lessons with animations and quizzes, progress and streaks

**Future goals**
- [ ] Animated row movement between SQL stages
- [ ] Example gallery page with community-submitted programs
- [ ] Graph and heap drawing, a recursion call-tree view in the playground
- [ ] A "find the bug" mode and timed exam mode
- [ ] Natural-sounding cloud voices instead of browser voices
- [ ] More languages (Java, C++) behind the same step-player
- [ ] Real accounts with a backend, and a teacher dashboard for classes

## Team

Built by a two-person team for the iQOO hackathon.
