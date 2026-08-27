# Jobbing

Personal Kanban for companies you applied to. Dark, Linear-like UI. Data stays on your machine in SQLite — no account, no cloud.

## Prerequisites

- Node.js 20+

## Setup

```bash
cd Jobbing
npm install
npm run dev
```

Then open [http://localhost:5173](http://localhost:5173). The API listens on [http://localhost:3001](http://localhost:3001). Vite proxies `/api` to the backend.

On first launch the API creates `server/data/jobbing.sqlite` and seeds interview prep templates plus a few **demo** applications so the board isn’t empty.

If `better-sqlite3` fails to load (native addon), from the repo root run:

```bash
npm rebuild better-sqlite3
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API (`tsx watch`) + Vite together |
| `npm test` | Server Vitest, then client Vitest + React Testing Library |
| `npm run build` | Compile server and client |
| `npm run seed` | Seed only if the database is empty |

## Reset the database

Stop the API, delete the SQLite file, start again (auto-seed on empty DB):

```bash
rm server/data/jobbing.sqlite
npm run dev
```

## What’s in the app

- **Board** (`/`) — drag cards across Wishlist → Applied → Screening → Interviewing → Offer → Accepted → Rejected → Withdrawn
- **Application** (`/applications/:id`) — Linear-style detail: properties, interviews, prep notes, activity, offer editor
- **Offers** (`/offers`) — side-by-side comparison (salary/bonus highlighted in EUR-equivalent)
- **Prep Guides** (`/prep`) — reusable templates by interview phase
- **Companies** (`/companies`) — company records reused by applications

Keyboard: press **C** on any page to add an application.

## Layout

```
client/   Vite + React + TypeScript + Tailwind
server/   Express + TypeORM + better-sqlite3
```
