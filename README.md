<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/banner-dark.svg?v=2">
    <img alt="CampusOS: Campus operations with an assistant that asks before it acts." src="docs/brand/banner-light.svg?v=2" width="100%">
  </picture>
</p>

<h1 align="center">CampusOS</h1>

<p align="center">Campus operations with an assistant that asks before it acts: schedules, rooms, assignments, events and announcements behind one typed API</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs&logoColor=white" alt="Next.js 15">
  <img src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white" alt="Express API">
  <img src="https://img.shields.io/badge/Prisma-MySQL-2D3748?logo=prisma&logoColor=white" alt="Prisma and MySQL">
  <img src="https://img.shields.io/badge/Gemini-assistant-8E75B2?logo=googlegemini&logoColor=white" alt="Gemini assistant">
  <img src="https://img.shields.io/badge/tests-52%20passing-2ea44f" alt="52 tests passing">
  <img src="https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white" alt="Docker Compose">
</p>

<p align="center">Runs locally with Docker Compose; everything except the assistant works without a Gemini key.</p>

| | |
|---|---|
| **Docs** | [docs/](docs) |
| **Repository** | <https://github.com/Turjo101365/CampusOS> |

<p align="center">
  <img src="docs/screens/pages/overview.webp" width="1200" alt="CampusOS overview dashboard">
</p>

## Contents

- [Overview](#overview)
- [Screenshots](#screenshots)
- [Architecture](#architecture)
- [Request lifecycle](#request-lifecycle)
- [Assistant tools](#assistant-tools)
- [Results](#results)
- [Quick start](#quick-start)
- [Configuration](#configuration)
- [Reliability](#reliability)
- [Limitations](#limitations)
- [Security and privacy](#security-and-privacy)
- [Credits](#credits)
- [Team](#team)

## Overview

Room bookings, deadlines and events live in separate places, and chat assistants that change data on their own are risky. CampusOS puts schedules, rooms, assignments, events, announcements and notifications behind one typed API, with a Gemini assistant that can read everything but only **proposes** changes.

Two rules hold everywhere: **the assistant never touches the database** (its tools call the same services as the REST API), and **every change needs the user's confirmation** — bookings, registrations and status changes are re-checked for permission and conflicts when confirmed.

### Key features

- **Schedule:** a student's or day's timetable.
- **Rooms:** conflict-free search by date, time, capacity, type and features; permission-checked bookings.
- **Assignments:** deadlines and legal status changes (pending → in progress → submitted).
- **Events:** time-window search and registration with capacity and schedule checks.
- **Announcements and notifications:** priority notices and user-scoped notifications.
- **AI assistant:** 7 read tools and 5 proposal-only tools; the user confirms each proposal.

### Endpoints

All routes are under `/api/v1` except `/health`, and share one response envelope (`success`, `data`, `message`, or a stable `error.code`).

| Method and path | Purpose |
|---|---|
| `GET /health` | Process health |
| `GET/POST /schedules`, `GET/PATCH/DELETE /schedules/{id}` | Schedules |
| `GET /rooms/available`, `GET/POST /rooms`, `POST /rooms/{id}/bookings` | Room search, rooms and confirmed bookings |
| `GET/POST /events`, `POST /events/{id}/registrations` | Events and confirmed registrations |
| `GET/POST /assignments`, `PATCH /assignments/{id}/status` | Assignments and confirmed status changes |
| `GET/POST /announcements`, `GET/POST /notifications` | Announcements and notifications |
| `GET/POST /users` | Users |
| `GET /ai/tools`, `POST /ai/chat` | Assistant tools and chat |

Full reference: [docs/api-documentation.md](docs/api-documentation.md).

## Screenshots

Every page, one picture each. Captured from a local run with the repository’s own seed data (`database/seed/`).

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/overview.webp" alt="Overview"><br><sub><b>Overview</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/schedule.webp" alt="Schedule"><br><sub><b>Schedule</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/rooms.webp" alt="Rooms"><br><sub><b>Rooms</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/events.webp" alt="Events"><br><sub><b>Events</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/assignments.webp" alt="Assignments"><br><sub><b>Assignments</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/announcements.webp" alt="Announcements"><br><sub><b>Announcements</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/notifications.webp" alt="Notifications"><br><sub><b>Notifications</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/ai-assistant.webp" alt="AI assistant"><br><sub><b>AI assistant</b></sub></td></tr>
</table>

## Architecture

```mermaid
flowchart LR
    U["Student / staff"] --> F["Next.js UI"]
    F -- "REST /api/v1" --> R["Route → validation → controller"]
    R --> S["Services"]
    AI["Gemini assistant"] -- "function tools" --> S
    S --> M["Models (Prisma)"]
    M --> DB[("MySQL")]
```

| File | Responsibility |
|---|---|
| `backend/modules/` | Announcements, assignments, events, notifications, rooms, schedule, users: routes, controllers, services, models |
| `backend/ai/` | Agent, tool allowlist, action proposals, prompts, chat memory |
| `backend/middleware/`, `backend/app.ts` | Identity, validation, errors, health route |
| `frontend/app/`, `frontend/features/` | Next.js pages; campus dashboard, AI assistant, notifications |
| `database/schema.prisma`, `database/migrations/`, `database/seed/` | Schema, migrations and seed fixtures |
| `tests/backend/`, `tests/frontend/` | Vitest suites |
| `docs/` | Architecture, database, API and AI design notes |

## Request lifecycle

Booking a room through the assistant:

```mermaid
sequenceDiagram
    participant U as Student
    participant F as UI
    participant A as API
    participant G as Gemini
    participant S as Room service
    U->>F: "Find a lab for 30 people on Sunday 2–4 pm and book it"
    F->>A: POST /api/v1/ai/chat
    A->>G: message + tool allowlist
    G->>A: findAvailableRooms(…)
    A->>S: same query as the REST API
    S-->>A: free rooms
    G->>A: proposeRoomBooking(room, time)
    A-->>F: proposal card (nothing written yet)
    U->>F: Confirm
    F->>A: POST /api/v1/rooms/{id}/bookings
    A->>S: re-check role, ownership and conflicts, then write
    S-->>F: CONFIRMED receipt
```

## Assistant tools

| Tool | Kind | What it does |
|---|---|---|
| `getSchedule` | Read | Student or day timetable |
| `findAvailableRooms` | Read | Conflict-free rooms by time, capacity and features |
| `getUpcomingAssignments` | Read | Deadlines and statuses |
| `getCampusEvents` | Read | Events in a time window |
| `getAnnouncements` | Read | Active and priority notices |
| `getMyRoomBookings`, `getMyEventRegistrations` | Read | The user's bookings and registrations |
| `proposeRoomBooking`, `proposeRoomBookingCancellation` | Proposal | Draft a booking or cancellation |
| `proposeEventRegistration`, `proposeEventRegistrationCancellation` | Proposal | Draft a registration or cancellation |
| `proposeAssignmentStatusUpdate` | Proposal | Draft a status change (pending → in progress → submitted) |

Proposal tools never write; the confirmation goes through the normal endpoint, which checks permissions and conflicts again.

## Results

| Check | Command | Result |
|---|---|---|
| Backend tests (12 Dec 2026) | `npm run test --workspace backend` | 46 passed |
| Frontend tests (12 Dec 2026) | `npm run test --workspace frontend` | 6 passed |

## Quick start

```bash
cp .env.example .env               # GEMINI_API_KEY is optional
npm install
docker compose up -d mysql
npm run db:generate && npm run db:migrate && npm run db:seed
npm run dev                        # UI http://localhost:3000 · API http://localhost:4000
npm test
```

## Configuration

Settings come from `.env`; see `.env.example`.

| Var | Default | Meaning |
|---|---|---|
| `DATABASE_URL`, `MYSQL_*` | Docker Compose credentials | MySQL connection |
| `BACKEND_PORT` | `4000` | API port |
| `FRONTEND_URL` | `http://localhost:3000` | Allowed browser origin |
| `NEXT_PUBLIC_API_URL` | `http://localhost:4000/api/v1` | API base URL for the browser |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | none | Enables the assistant (Gemini through its OpenAI-compatible endpoint) |
| `DEV_USER_ID` | `20-40532` | Development identity fallback |

## Reliability

| Layer | What it does |
|---|---|
| Boundary | The AI layer cannot import the database client; tools call domain services |
| Confirmation | Every mutation re-resolves the actor, checks role and ownership, re-checks conflicts, then writes |
| Validation | zod on every request; one response envelope with stable error codes |
| Optional AI | The rest of the app works without a Gemini key |
| Tests | 52 Vitest tests across the API, operational actions and frontend helpers |

## Limitations

- Local authentication uses an `x-user-id` header for development; production needs a real identity provider.
- There is no hosted deployment; it runs locally with Docker Compose.

## Security and privacy

- The assistant only sees tool results, never the database; it cannot write without the user's confirmation.
- Never commit `.env` or API keys; replace the development identity header before any real use.
- helmet and CORS limit the API to the configured frontend origin.

## Credits

- The assistant runs on Google Gemini through its OpenAI-compatible endpoint.
- Open-source packages: Next.js, React, Tailwind CSS, Radix UI, Express, zod, helmet, Prisma, Vitest.
- Design notes: [architecture](docs/architecture.md), [database](docs/database-design.md), [AI agent](docs/ai-agent-design.md), [sample queries](docs/sample-queries.md). Original full write-up: [docs/DOCUMENTATION.md](docs/DOCUMENTATION.md).
- License: see [LICENSE](LICENSE).

## Team

| Name | Role | GitHub |
|---|---|---|
| Tanmoy Chowdhury Turjo | Contributor | [@Turjo101365](https://github.com/Turjo101365) |

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
