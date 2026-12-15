<div align="center">

# YourPrepBuddy

**Watch your code run, one line at a time.**

A browser-based study tool that lets students step through Python and SQL and see every variable, function call and row change, instead of running code in their heads.

![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646cff?logo=vite&logoColor=white)
![Tailwind](https://img.shields.io/badge/Tailwind-v4-38bdf8?logo=tailwindcss&logoColor=white)

[Live demo](https://yourprepbuddy.vercel.app/) · [Features](#features) · [Quick start](#quick-start) · [Architecture](#architecture) · [Roadmap](#roadmap)

</div>

---


## Sample images of the web app (Landing Page + Animated Explaination)

<img width="1886" height="883" alt="Screenshot 2026-12-15 143112" src="https://github.com/user-attachments/assets/736ee167-ee89-4397-8e58-b914d838b107" />
<img width="1886" height="1073" alt="Screenshot 2026-12-15 143140" src="https://github.com/user-attachments/assets/95fee2f9-0c7d-47d1-abc2-7a3d0136c3ba" />
<img width="1886" height="1078" alt="image" src="https://github.com/user-attachments/assets/f5993ea5-0604-411d-a529-dee04d5d7604" />




## Why

Most mistakes in exams and coding interviews come from guessing what a loop, a recursive call or a query does. Existing tools show either Python *or* SQL, and rarely explain *why* a step happened. YourPrepBuddy puts both in one place, with guided lessons and an AI tutor that is grounded in the real execution trace.

Built for the **iQOO hackathon (December 2026)**.

## Features

| Feature | Description |
|:---|:---|
| **Python Visualizer** | Paste any Python program and execute it step by step. Move forward, backward, or scrub through the execution timeline. Inspect stack frames, local variables, heap objects, and program output at every step. |
| **SQL Visualizer** | Execute queries on a sample school database and visualize how SQL processes each clause. See intermediate tables, with filtered-out rows remaining visible and struck through. |
| **Guided Lessons** | Learn through six interactive lessons covering Binary Search, Linked Lists, Recursion, WHERE, JOINs, and GROUP BY. Each lesson follows an Explain → Try → Check workflow. |
| **AI Tutor** | Get plain-language explanations of the current execution step, along with hints for identifying and understanding errors. Responses are grounded in the actual execution trace. |
| **Accounts & Progress** | Sign up, sign in, or continue as a guest. Track lesson completion and save learning progress per user. |
| **Light & Dark Themes** | Switch between accessible light and dark themes. Includes visible keyboard focus indicators, reduced-motion support, and responsive layouts for mobile devices.

### Status

| Area | State |
| --- | --- |
| Landing page (live trace demo, SQL stage demo) | Done |
| Sign in / sign up, guest mode (mock auth) | Done |
| App shell, dashboard, lessons, profile | Done |
| Python engine (Pyodide + `sys.settrace` in a Web Worker) | Done (steps, frames, objects, output, errors, step cap) |
| SQL engine (sql.js, staged sub-queries) | Done (SELECT stages, JOIN, GROUP BY, HAVING, INSERT, UPDATE, DELETE) |
| Monaco editor | Done (falls back to a textarea if it cannot load) |
| AI tutor | Planned |

## Live demo

Deployed on Vercel: **https://yourprepbuddy.vercel.app/**

## Quick start

Requires **Node 20+**.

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

## Architecture

A static single-page app. Nothing runs on a server except (planned) one serverless function for the AI tutor.

```
Browser
 ├─ React UI (pages, components)
 ├─ Python engine   Pyodide in a Web Worker, sys.settrace  ──▶ Trace
 ├─ SQL engine      sql.js (SQLite WASM), staged queries   ──▶ SqlRun
 └─ AI tutor        one serverless function, canned-hint fallback
```

The UI and the engines meet at [`src/types/trace.ts`](src/types/trace.ts):

- **`Trace`**: `steps[]`, each with the current line, call stack frames, heap objects and stdout. Capped at 1000 steps and 3 seconds.
- **`SqlRun`**: `stages[]`, each with the clause, the intermediate table, dropped row indexes and a one-line explanation.

### Project layout

```
src/
  App.tsx                  routes
  index.css                design tokens (light + dark)
  lib/                     auth (mock), theme, lesson progress
  types/trace.ts           engine contracts
  data/                    lesson catalogue, demo traces
  components/              TraceDemo, SqlStagesDemo, CodeLines, Brand, ui
  pages/
    Landing.tsx
    auth/                  SignIn, SignUp, form fields
    app/                   AppShell, Dashboard, Python/SQL visualizers, Lessons, Profile
```

### Routes

| Path | Page | Sign-in |
| --- | --- | --- |
| `/` | Landing | No |
| `/signin`, `/signup` | Auth | No |
| `/app` | Dashboard | Yes (guest ok) |
| `/app/python`, `/app/sql` | Visualizers (`?lesson=<slug>` preloads code) | Yes |
| `/app/lessons`, `/app/lessons/:slug` | Lessons | Yes |
| `/app/profile` | Profile | Yes |

## Design

Cool graph-paper background, navy ink, blue for actions, and **highlighter yellow reserved for the line that is running now**. Schibsted Grotesk for the interface, JetBrains Mono for code only (ligatures off, so `<=` reads the way students type it). Tokens live in [`src/index.css`](src/index.css); dark mode swaps the variables.

## Authentication (demo)

Accounts are stored in `localStorage` with SHA-256 hashed passwords. This is **not real security**. To move to a backend, replace the `api` object in [`src/lib/auth.tsx`](src/lib/auth.tsx); the rest of the app only uses `useAuth()`.

## Deploy

The repo includes `vercel.json` (SPA rewrite). On Vercel: import the repo, framework preset **Vite**, build command `npm run build`, output directory `dist`. No environment variables are needed yet.

## Roadmap

- [x] Landing page, auth, app shell, lessons UI
- [x] Python tracer and frames/objects panels
- [x] Object-graph arrows, linked list and tree drawing
- [x] SQL stage engine
- [ ] Row animations between stages
- [x] Monaco editor
- [x] AI explain and hint function
- [x] Shareable links (code in the URL)
- [ ] Example gallery page
- [ ] Real accounts, teacher dashboard

## Team

Built by a two-person team for the iQOO hackathon.

## AI explanations (optional)

The "Explain this step" box calls a Vercel function, `api/explain.ts`. Set one of these environment variables in Vercel (Settings, Environment Variables, then redeploy). The first one that is set is used:

| Variable | Provider |
| --- | --- |
| `LLM_API_KEY` | Any OpenAI-compatible API. Defaults to Groq (free tier). Set `LLM_BASE_URL` and `LLM_MODEL` for others, for example xAI. |
| `GEMINI_API_KEY` | Google Gemini (free tier). The model is picked from the live model list. |
| `ANTHROPIC_API_KEY` | Anthropic Claude Haiku. |

With none set, the box says AI explanations are not switched on, and the built-in step-by-step explanations still work. Keys stay on the server and never reach the browser.
