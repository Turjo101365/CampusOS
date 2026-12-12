# Full technical documentation

> The original, complete write-up of this project, moved here from the README unchanged. The short overview is in the [README](../README.md).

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

- [Architecture](architecture.md)
- [Database design](database-design.md)
- [API documentation](api-documentation.md)
- [AI agent design](ai-agent-design.md)
- [Sample evaluation queries](sample-queries.md)

## API conventions

Successful responses use one envelope:

```json
{
  "success": true,
  "data": {},
  "message": "Operation successful"
}
```

Errors use the same top-level shape with `success: false`, `data: null`, and a stable `error.code`. See [API documentation](api-documentation.md) for routes and examples.

## License

See [LICENSE](../LICENSE).
