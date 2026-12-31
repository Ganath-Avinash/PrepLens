<div align="center">

<img src="docs/banner.svg" alt="PrepLens: watch your code run, one line at a time" width="100%">

# PrepLens

**Understanding over assuming.**

A browser-based study tool that visualises DSA and DBMS step by step, so students learn what actually happens when code runs instead of guessing.

[![Live demo](https://img.shields.io/badge/Live%20demo-prototype--preplens.vercel.app-ffd43b?style=for-the-badge&labelColor=152238)](https://prototype-preplens.vercel.app/)

[![CI](https://github.com/Ganath-Avinash/PrepLens/actions/workflows/ci.yml/badge.svg)](https://github.com/Ganath-Avinash/PrepLens/actions/workflows/ci.yml)

</div>

> [!IMPORTANT]
> **If you are here to evaluate PrepLens, try the Pro plan to see every feature and capability.** Open the [live demo](https://prototype-preplens.vercel.app/), press **Sign in**, then **Fill in Pro login**. Ready-made logins are listed under [Plans](#plans).

## The problem

Students can read code, but they cannot see it run. To answer "what does this loop print?" or "which rows does this query return?", they hold every variable, call and row in their head. Somewhere in the middle they assume, slip, and only find out in the exam or the interview.

## What PrepLens does

- **DSA:** step through a program line by line. See the call stack, every variable, and lists, linked lists and trees drawn as pictures.
- **DBMS:** watch a query run clause by clause, with the table after each step and removed rows struck through.
- **Learn what matters:** short animated lessons, a Find the bug game, 25 SQL interview questions and a revision queue for what you got wrong.
- **Lens, an AI helper,** explains any step in plain English and can read it aloud.

## Screenshots

<img src="docs/screenshots/landing.png" alt="PrepLens landing page with a live trace demo" width="100%">

<img src="docs/screenshots/sql-playground.png" alt="DBMS playground showing a query running clause by clause" width="100%">

<img src="docs/screenshots/python-playground.png" alt="DSA playground stepping through binary search" width="100%">

## Plans

| | Guest | Account | Pro |
| --- | --- | --- | --- |
| **Price** | $0, no sign-in | $0 with a sign-in | $3 for the whole year |
| **Lens AI answers** | 3 a day | 15 a day | Unlimited |
| **Find the bug** | 3 programs | All 8 | All 8 |
| **SQL interview questions** | 5 | 15 | All 25 |
| **Predict mode, sharing, Company database** | No | Yes | Yes |
| **Saved runs, revision queue, kept progress** | No | Yes (5 saved runs) | Yes (unlimited) |
| **Advanced lessons (window functions, recursion)** | No | No | Yes |

This is a prototype, so every plan can be tried with these ready-made logins:

| Plan | Email | Password |
| --- | --- | --- |
| Guest | Press **Continue as guest** | None |
| Account | `student@preplens.demo` | `Student@123` |
| Pro | `pro@preplens.demo` | `ProUser@123` |

---

## How it is built

Everything runs in the browser. Code goes to an engine, the engine records every step, and the screen draws one step at a time.

```mermaid
flowchart LR
  A["You write code"] --> B["Engine runs it<br/>and records every step"]
  B --> C["A list of steps"]
  C --> D["Screen draws one step<br/>narration and Lens"]
  style C fill:#ffd43b,stroke:#152238,color:#152238
```

- **DSA engine:** Pyodide (Python compiled to WebAssembly) in a Web Worker, with a `sys.settrace` tracer that records each line, call and return. Runs stop after 1,000 steps or 8 seconds.
- **DBMS engine:** sql.js (SQLite compiled to WebAssembly). A query is split into clauses and each stage runs as its own sub-query.
- **One player for both:** the screen is a pure function of the step number, so back, forward, scrub and keyboard control come for free.
- **Stack:** React 19, TypeScript, Vite, Tailwind v4, Monaco editor. Lens runs in one Vercel serverless function (`api/explain.ts`), so the AI key never reaches the browser.

## Run it locally

Requires Node 20 or newer.

```bash
git clone https://github.com/Ganath-Avinash/PrepLens.git
cd PrepLens
npm install
npm run dev        # http://localhost:5173
```

**Tests.** `npm test` runs 87 tests. The main ones run every read-only SQL example and interview answer through the step-by-step engine, and check that the last step is exactly what SQLite itself returns. `python -m unittest discover tests` checks the Python tracer. Both run on every push.

Use `npm run build` to type-check and build, and press **Ctrl+B** in the app to collapse the sidebar. To enable Lens, set `LLM_API_KEY` (any OpenAI-compatible provider, Groq by default), `GEMINI_API_KEY` or `ANTHROPIC_API_KEY` on Vercel. Without a key everything else still works.

## Security

Keys stay on the server. The site sends a strict Content Security Policy and standard protective headers. The AI endpoint has size caps and a rate limit, user code only runs in the browser, and `npm audit` reports no known production vulnerabilities.

Accounts, plans and progress are stored in the browser (no backend), so plan limits are enforced in the app, not on a server. Next steps, in order: count Lens answers on the server, real sign-in (Supabase or Clerk), the plan stored and checked on the server, then payments (Stripe or Razorpay).

## Roadmap

- **Next:** Python interview library, timed exam mode, sorting race.
- **Later:** graph and heap drawing, more languages (Java, C++), a teacher dashboard, real accounts and payments.

## Business view, honestly

The audience is engineering students preparing for exams and placements, who are price-sensitive and have free alternatives. Estimates for year one at $3 a year:

- **Bare minimum as we finish:** 2,000 users, 2% pay, 40 buyers, about $120.
- **Realistic:** 10,000 users, 3% pay, 300 buyers, about $900.
- **Goal:** 50,000 users, 4% pay, 2,000 buyers, about $6,000.

A complete, working learning tool and a strong portfolio piece. Real revenue would come from college licences (about $200 to $600 a year each) or a higher individual price ($12 to $20 a year).

## Team

Built by **Ganath Avinash G R** and **Mithra H** for the iQOO Hackathon, December 2026.

### My role and how I used AI

The commits in this repository are mine ([Ganath Avinash](https://github.com/Ganath-Avinash)): the Python and SQL engines, the step player, the lessons, the Lens AI endpoint and the interface. I built them with [Claude Code](https://www.anthropic.com/claude-code), which wrote much of the code and is named as author or co-author on the commits it helped with.

&copy; 2026 PrepLens. Released under the [MIT licence](LICENSE).
