# MeetMind — AI Meeting Notes

**MeetMind** is a web app that turns messy meeting notes into clear summaries and
trackable action items. It was built as an original implementation inspired by
**Notion Notetaker** (featured on Product Hunt) — the problem it solves is a familiar
one: after a meeting, the notes sit in a document, nobody remembers exactly what was
decided, and follow-up tasks quietly get forgotten. MeetMind keeps meetings, notes,
AI-generated summaries and action items together in one place, so decisions and
responsibilities stay visible until they are done.

## Features

- **Dashboard** — total meetings, meetings this week, open action items and
  completion percentage, plus recent and upcoming meeting lists.
- **Meetings** — browse all meetings with live search and tag/status filters.
- **Meeting detail** — attendees, tags, a notes editor, and an action-item
  checklist (add, tick off, delete).
- **Full CRUD** — create, read, update and delete meetings and action items,
  all through a REST API with validation and JSON error responses.
- **AI summary** — one click generates a structured summary (key points +
  decisions) from a meeting's notes and saves it on the meeting.
- **AI action-item extraction** — one click scans the notes for commitments
  ("Priya will…", "TODO: …") and creates action items with owners.
- **Action items page** — every follow-up across all meetings, filterable by
  status (including **overdue only**) and owner. Open items past their due
  date are highlighted with an Overdue badge and sorted to the top, and the
  dashboard reports how many are overdue.

## Screenshots

| Dashboard | Meetings |
| --- | --- |
| ![Dashboard](screenshots/01-dashboard.png) | ![Meetings list](screenshots/02-meetings-list.png) |

| Meeting detail with AI summary | Action items |
| --- | --- |
| ![Meeting detail with AI summary](screenshots/03-meeting-detail-ai.png) | ![Action items](screenshots/04-action-items.png) |

![New meeting form](screenshots/05-new-meeting-form.png)

## How the assignment requirements are covered

| Requirement | Where it lives |
| --- | --- |
| Functional components, JSX, props & destructuring, reusable components | `components/` — Navbar, MeetingCard, StatCard, Button, Badge, Modal, SearchBar, ActionItemRow, SummaryPanel, MeetingForm, LoadingSpinner, ErrorState |
| Routing & navigation | Next.js App Router: `/`, `/meetings`, `/meetings/[id]`, `/meetings/new`, `/meetings/[id]/edit`, `/actions` |
| Hooks (`useState`, `useEffect`), event handling, objects/arrays in state | Throughout the pages and `context/AppContext.jsx` |
| Controlled forms + validation | `components/MeetingForm.jsx` (inline errors, mirrors API validation) and the add-action form |
| React Context API (`createContext`, Provider, `useContext`) | `context/AppContext.jsx` — `AppProvider` + `useApp()` hook share meetings, action items, search/filter state and CRUD helpers across all pages, avoiding prop drilling |
| Tailwind CSS, responsive Flexbox/Grid layouts | All styling is Tailwind utility classes; layouts adapt from mobile to desktop |
| REST API integration with Fetch, loading & error states | Route handlers under `app/api/…`; every page shows loading spinners and error panels with retry |
| CRUD operations | Meetings: `GET/POST /api/meetings`, `GET/PATCH/DELETE /api/meetings/[id]`; Actions: `GET/POST /api/meetings/[id]/actions`, `GET /api/actions`, `PATCH/DELETE /api/actions/[id]` |
| AI feature (meaningful, not a chatbot) | `POST /api/ai/summarize` and `POST /api/ai/extract`, powered by Google Gemini (`gemini-3.5-flash-lite`) via the `@google/genai` SDK, with a built-in local fallback when no key is configured |

## Tech stack

- **Next.js 16** (App Router) + **React 19** + **JavaScript**
- **Tailwind CSS 4** for styling
- **Google Gemini** (`@google/genai`) for the AI features — server-side only
- A small **JSON file store** (`data/db.json`, seeded from `lib/seed.js`) so the
  project runs anywhere with zero database setup

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The app seeds itself with six
sample meetings and ten action items on first run, so every feature works
immediately.

Run the unit tests (fallback AI extraction/summary, overdue logic, and
due-date validation) with:

```bash
npm test
```

## Enabling live AI (optional)

Without a key, the AI buttons use a built-in local fallback (extractive summary +
pattern-based extraction) and the UI labels the output accordingly. For live
Gemini-generated results:

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY=<your key>`.
3. Restart the dev server.

The key is only ever read on the server (`process.env.GEMINI_API_KEY`) and is
never committed — `.env*` is git-ignored (except `.env.example`).

## Project structure

```
app/            Pages (App Router) and API route handlers
  api/          REST endpoints: meetings, actions, ai
components/     Reusable UI components
context/        AppContext — global state via React Context API
lib/            store.js (JSON store), seed.js, ai.js (Gemini + fallback),
                actionItems.js (overdue/sorting), validation.js
tests/          Unit tests, run with `npm test` (Node's built-in runner)
data/           db.json — created automatically on first run
```

