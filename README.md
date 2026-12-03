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

**Contents:** [In 30 seconds](#in-30-seconds) · [How it works](#how-it-works) · [Screenshots](#screenshots) · [Limitations](#limitations) · [Team](#team) · [Full technical documentation](#full-technical-documentation)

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

## Screenshots

Every page, one picture each. Captured from a local run with the repository’s own seed data (`database/seed/`).

<table>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/overview.webp" alt="Overview"><br><sub><b>Overview</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/schedule.webp" alt="Schedule"><br><sub><b>Schedule</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/rooms.webp" alt="Rooms"><br><sub><b>Rooms</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/events.webp" alt="Events"><br><sub><b>Events</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/assignments.webp" alt="Assignments"><br><sub><b>Assignments</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/announcements.webp" alt="Announcements"><br><sub><b>Announcements</b></sub></td></tr>
<tr><td width="50%" valign="top"><img src="docs/screens/pages/notifications.webp" alt="Notifications"><br><sub><b>Notifications</b></sub></td><td width="50%" valign="top"><img src="docs/screens/pages/ai-assistant.webp" alt="AI assistant"><br><sub><b>AI assistant</b></sub></td></tr>
</table>

## Limitations

- Local authentication uses an `x-user-id` header for development.

## Team

| Name | Role | GitHub |
| --- | --- | --- |
| Tanmoy Chowdhury Turjo | Contributor | [@Turjo101365](https://github.com/Turjo101365) |

## Licence

Released under the [MIT licence](LICENSE).

## Full technical documentation

The complete original write-up — architecture, API reference, configuration and design notes — is kept below unchanged.

<details>
<summary><b>Open the full documentation</b></summary>

# CampusOS

CampusOS is an AI-powered campus operations platform that unifies schedules, rooms, assignments, events, and announcements behind a typed API and a confirmation-gated Gemini-powered assistant.

## Architecture

This repository is an npm workspace with strict runtime boundaries:

```text
.
├── backend/            Express + TypeScript API, service layer, and AI orchestration
├── database/           Prisma schema, migrations, seed fixtures, and seed runner
├── docs/               Architecture, database, API, and AI design decisions
├── frontend/           Next.js + TypeScript + Tailwind + Shadcn-style UI
└── tests/              Backend and frontend verification suites
```

Backend feature dependencies point inward:

```text
HTTP route → validation → controller → service → model/repository → Prisma → MySQL
                                      ↑
Gemini agent → function tool ─────────┘
```

The AI layer cannot import the database client. Five read tools call the same query services used by the REST API. Three proposal-only tools can prepare a room booking, event registration, or assignment status change, but only an explicit user confirmation invokes the corresponding REST mutation.

## Operational actions

The assistant supports three confirmation-gated actions:

- Book an available room.
- Register the current user for an event.
- Update the current student's assignment status.

Each mutation resolves the authenticated actor, enforces role and ownership rules, rechecks domain conflicts, writes through the service/model boundary, and returns a structured `CONFIRMED` receipt. The local `x-user-id` identity mechanism is development-only; use verified authentication in production.

## Prerequisites

- Node.js 20+
- npm 10+
- Docker Desktop or another Docker Compose runtime
- A Gemini API key for the AI assistant (the rest of the application works without one)

## Local setup

1. Copy the environment template:

   ```bash
   cp .env.example .env
   ```

   On PowerShell:

   ```powershell
   Copy-Item .env.example .env
   ```

2. Install workspace dependencies:

   ```bash
   npm install
   ```

3. Start MySQL and wait for its health check:

   ```bash
   docker compose up -d mysql
   docker compose ps
   ```

4. Generate the Prisma client, apply migrations, and load demo data:

   ```bash
   npm run db:generate
   npm run db:migrate
   npm run db:seed
   ```

5. Start the frontend and backend together:

   ```bash
   npm run dev
   ```

Open the dashboard at [http://localhost:3000](http://localhost:3000). The API listens at `http://localhost:4000`; its health endpoint is `GET /health`.

## Environment variables

| Variable | Purpose | Default |
| --- | --- | --- |
| `DATABASE_URL` | Prisma MySQL connection string | Docker Compose credentials |
| `BACKEND_PORT` | Express listen port | `4000` |
| `FRONTEND_URL` | Allowed browser origin | `http://localhost:3000` |
| `NEXT_PUBLIC_API_URL` | Browser-visible API base URL | `http://localhost:4000/api/v1` |
| `GEMINI_API_KEY` | Enables the AI assistant | empty |
| `GEMINI_MODEL` | Gemini model ID (via the OpenAI-compatible Chat Completions endpoint) | `gemini-2.0-flash` |
| `DEV_USER_ID` | Local request identity fallback | `20-40532` |

Never commit `.env` or API keys. Production deployments should replace the development identity header with a verified identity provider.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Run both workspaces in watch mode |
| `npm run build` | Build the API and Next.js application |
| `npm run typecheck` | Type-check both workspaces |
| `npm test` | Run backend and frontend tests |
| `npm run db:migrate` | Create/apply a development Prisma migration |
| `npm run db:seed` | Reset and load deterministic hackathon fixtures |
| `npm run db:studio` | Open Prisma Studio |

## Documentation

- [Architecture](docs/architecture.md)
- [Database design](docs/database-design.md)
- [API documentation](docs/api-documentation.md)
- [AI agent design](docs/ai-agent-design.md)
- [Sample evaluation queries](docs/sample-queries.md)

## API conventions

Successful responses use one envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Errors use the same top-level shape with `success: false`, `data: null`, and a stable `error.code`. See [API documentation](docs/api-documentation.md) for routes and examples.

## License

See [LICENSE](LICENSE).

</details>

---

<p align="center"><sub>Part of <a href="https://github.com/Turjo101365">Tanmoy Chowdhury Turjo</a>’s portfolio · <a href="https://turjo-portfolio.onrender.com">turjo-portfolio.onrender.com</a></sub></p>
