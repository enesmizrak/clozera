# Clozera

Open-source language learning app built around cloze-based practice.

## Stack

| Layer | Technology |
| --- | --- |
| Language | TypeScript 7 everywhere, Zod 4 schemas shared by API and UI |
| Web app | TanStack Start (SSR) + Router, Query, DB, Form, Table, Charts, Markdown, Hotkeys; React 19 |
| UI | shadcn/ui on Vercel UI SDK, Tailwind CSS v4, `@shadcn/lint` design-system rules |
| Client state | TanStack DB/Query for server data, URL search params for navigation, Zustand for device preferences |
| API | Express 5, Mongoose 9, Better Auth, Effect 4 for typed service errors |
| Email | React Email templates, Resend in production, Mailpit locally |
| Tooling | pnpm workspaces, Vite+ (build, Vitest, Oxlint, Oxfmt), Node 26 type stripping |

See [doc/architecture.md](doc/architecture.md) for how the pieces fit together and why.

Domain vocabulary lives in [CONTEXT.md](CONTEXT.md); architecture decisions are recorded in [docs/adr](docs/adr).

## Repository layout

```
packages/shared   @clozera/shared: API contracts, Zod schemas, sentence helpers
packages/emails   @clozera/emails: React Email templates for auth emails
backend           @clozera/backend: REST API under /api, Better Auth under /api/auth
frontend          @clozera/frontend: TanStack Start app; proxies /api to the backend
tooling           Lint and format settings shared by every workspace
```

## Development

Use Node.js 26 or newer (see `.node-version` files) and pnpm 12.29.0. Install once from the root:

```sh
pnpm install --frozen-lockfile
cp backend/.env.example backend/.env
```

Start MongoDB and Mailpit, then the API and the web app in two terminals:

```sh
docker compose up -d mongodb mailpit
pnpm run dev:api
pnpm run dev:web
```

New accounts must confirm their email. With `EMAIL_TRANSPORT=smtp` and
`SMTP_URL=smtp://localhost:1025` in `backend/.env`, emails arrive in Mailpit at
http://localhost:8025; without them they are printed in the API terminal.
`pnpm run dev:emails` opens the React Email template preview on http://localhost:3030.

Open http://localhost:5173. The web app proxies `/api` to the API on port 3000, so the
auth cookie is first-party and also available during server rendering.

Seed local content with an admin account (see `backend/.env.example`):

```sh
pnpm --filter @clozera/backend run admin:upsert
pnpm --filter @clozera/backend run seed:initials
```

## Validation

```sh
pnpm run typecheck
pnpm run check
pnpm test
pnpm run test:integration
pnpm run build
```

CI (.github/workflows/ci.yml) runs the same commands on every push to main and every pull request, with integration tests against a MongoDB 9.0 service.

`pnpm run test:integration` needs the local MongoDB and `backend/.env.test.local`
(copy `backend/.env.test.example`).

## Docker

`docker compose up --build` runs MongoDB, the API and the web app. Images build from the
repository root because both applications use the shared workspace. See
[doc/docker-usage.md](doc/docker-usage.md).
Production runs on Coolify behind Cloudflare; see [doc/deployment.md](doc/deployment.md).

Compose pulls the latest MongoDB 9.0 and Mailpit 1.35 patches on startup.
MongoDB uses a fresh `mongodb90-data` volume. The old
`mongodb80-data` volume remains untouched. To keep existing data, stop application
writes and use the previous Compose configuration to back up the 8.0 database.
Follow MongoDB’s supported upgrade path on a copy and verify the data before
switching over. Never mount the original 8.0 volume directly into MongoDB 9.
Use `docker compose stop` for ordinary shutdowns; `docker compose down -v` deletes
the database volume.

## Upgrading existing installations

Accounts created before Better Auth used weak PBKDF2 hashes, which are deleted rather
than migrated. Run the migration once per database; it is a dry run unless `--apply`
is passed. It marks those accounts' emails as verified, and `--notify` emails each
learner a link to choose a new password:

```sh
pnpm --filter @clozera/backend run auth:migrate-legacy
pnpm --filter @clozera/backend run auth:migrate-legacy --apply --notify
```

Existing sessions end with this upgrade. Production needs `BETTER_AUTH_SECRET` and
`RESEND_API_KEY`; see [doc/architecture.md](doc/architecture.md#deployment).
