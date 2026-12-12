<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg">
  <img alt="CampusOS: Campus operations with an assistant that asks before it acts." src="docs/brand/banner-light.svg" width="100%">
</picture>

**An AI-powered campus operations platform.** CampusOS unifies schedules, rooms, assignments, events and announcements behind a typed API, with a Gemini-powered assistant that can read everything but only proposes changes — every booking, registration or status update needs the user’s confirmation.

![Next.js: TypeScript](https://img.shields.io/badge/Next.js-TypeScript-1F1214?logo=nextdotjs) ![Express: API](https://img.shields.io/badge/Express-API-1F1214?logo=express) ![Prisma: MySQL](https://img.shields.io/badge/Prisma-MySQL-1F1214?logo=prisma) ![Gemini: assistant](https://img.shields.io/badge/Gemini-assistant-1F1214?logo=googlegemini) [![licence: MIT](https://img.shields.io/badge/licence-MIT-1F1214)](LICENSE)

|  |  |
| --- | --- |
| **Docs** | [docs/](docs) |
| **Repository** | https://github.com/Turjo101365/campusos |

**Contents:** [In 30 seconds](#in-30-seconds) · [How it works](#how-it-works) · [What's inside](#whats-inside) · [Screenshots](#screenshots) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Project structure](#project-structure) · [Limitations](#limitations) · [Team](#team) · [Full documentation](docs/DOCUMENTATION.md)

## In 30 seconds

- **The problem.** Room bookings, deadlines and events live in separate places, and chat assistants that change data on their own are risky.
- **What we built.** An npm-workspace monorepo: Express + TypeScript API, Prisma + MySQL, and a Next.js front end.
- **How we use AI.** Five read tools call the same services as the REST API; three proposal-only tools return a draft that the user must confirm.
- **Where it stands.** Runs locally with Docker Compose; the rest of the app works without a Gemini key.

## How it works

```mermaid
flowchart LR
  U["User"] --> F["Next.js UI"]
  F --> API["Express API<br/>route → validation → service"]
  AI["Gemini assistant"] -->|"read tools"| API
  AI -->|"proposal tools"| P["Draft action"]
  P -->|"user confirms"| API
  API --> DB[("MySQL via Prisma")]
```

## What's inside

| For | What they get |
| --- | --- |
| Students | Schedule, assignments with deadlines, events with registration, announcements and notifications on one dashboard |
| Campus staff | Room availability and bookings, event and announcement management, behind one typed API |
| Everyone | An AI assistant that can answer from all campus data but only proposes bookings, registrations and assignment actions — you confirm each one |

## Screenshots

Every page, one picture each. Captured from a local run with the repository’s own seed data (`database/seed/`).

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/overview.webp" alt="Overview"><br><sub><b>Overview</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/schedule.webp" alt="Schedule"><br><sub><b>Schedule</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/rooms.webp" alt="Rooms"><br><sub><b>Rooms</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/events.webp" alt="Events"><br><sub><b>Events</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/assignments.webp" alt="Assignments"><br><sub><b>Assignments</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/announcements.webp" alt="Announcements"><br><sub><b>Announcements</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/notifications.webp" alt="Notifications"><br><sub><b>Notifications</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/ai-assistant.webp" alt="AI assistant"><br><sub><b>AI assistant</b></sub></td></tr>
</table>

## Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 15, React 19, TypeScript, Tailwind CSS, Radix (shadcn-style) components |
| Backend | Express, TypeScript, zod validation, helmet, node-cron; route → controller → service layers |
| Data | MySQL (Docker), Prisma schema, migrations and seed fixtures |
| AI | Gemini (default `gemini-2.0-flash`) through the OpenAI-compatible chat API; read tools and proposal-only tools |
| Tooling | npm workspaces, Docker Compose, backend and frontend test suites |

## Quick start

```bash
cp .env.example .env               # GEMINI_API_KEY is optional
npm install
docker compose up -d mysql
npm run db:generate && npm run db:migrate && npm run db:seed
npm run dev                        # UI http://localhost:3000 · API http://localhost:4000
```

## Project structure

```text
backend/
├── modules/      announcements, assignments, events, notifications, rooms, schedule, users
├── ai/           Gemini agent, tools, action proposals, chat memory
└── app.ts        Express app (middleware, routes, /health)
frontend/
├── app/          Next.js pages
├── features/     campus dashboard, AI assistant, notifications
└── components/   UI components
database/         Prisma schema, migrations, seed data
docs/             architecture, database, API and AI design notes
tests/            backend and frontend tests
```

## Limitations

- Local authentication uses an `x-user-id` header for development.

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Tanmoy Chowdhury Turjo | Contributor | [@Turjo101365](https://github.com/Turjo101365) |

## Licence

Released under the [MIT licence](LICENSE).

## Acknowledgements

The assistant runs on Google Gemini through its OpenAI-compatible endpoint.

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
