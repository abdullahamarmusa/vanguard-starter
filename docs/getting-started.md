# Getting started

This guide takes you from a fresh clone to a running application. The default
path needs only Node.js and pnpm; PostgreSQL and an AI provider are optional.

## Prerequisites

- Node.js 24 or newer
- pnpm 11.20.0
- Optional: Docker Desktop or another PostgreSQL 17 instance
- Optional: an OpenAI-compatible Chat Completions API key and model name

Enable Corepack if pnpm is not already available:

```bash
corepack enable
pnpm --version
```

## Install and run

```bash
pnpm install
cp .env.example .env
pnpm dev
```

On PowerShell:

```powershell
Copy-Item .env.example .env
```

Open <http://localhost:3000>.

`.env` is optional. The starter has safe defaults for every value and renders
setup states instead of failing when optional services are absent. Next.js also
loads `.env.local` for local overrides; Drizzle Kit and Docker Compose read
`.env`, so keep shared local values there.

## First route tour

| Route         | What to look at                                              |
| ------------- | ------------------------------------------------------------ |
| `/`           | Landing page, scope, quick start, theme toggle, PWA controls |
| `/dashboard`  | Sample metrics, charts, table, and runtime environment card  |
| `/playground` | Streaming chat client and provider configuration state       |
| `/prompts`    | Optional PostgreSQL example: list, create, delete            |
| `/ui-kit`     | Buttons, cards, inputs, badges, modal, drawer, toast         |
| `/api/health` | JSON status for the app, database, and AI configuration      |

The dashboard numbers are illustrative. They are not seeded database records
and are not connected to a provider.

## Enable AI chat (optional)

Add an OpenAI-compatible endpoint, key, and model to `.env`:

```dotenv
AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=your-key
AI_MODEL=your-model
```

Restart `pnpm dev`, then open `/playground`. The page should show
`Provider configured`, and the input becomes enabled.

The adapter targets the OpenAI Chat Completions wire format, not a specific
vendor SDK. See [Configuration](configuration.md) for compatible endpoints,
timeouts, retries, and token limits.

Without credentials, `/playground` displays the setup steps and `/api/ai/chat`
returns a typed `503` configuration error. The rest of the application is
unaffected.

## Enable PostgreSQL (optional)

The repository includes a local PostgreSQL 17 service and two database roles:

- `app_migrator` owns the schema and runs migrations.
- `app_runtime` is the least-privilege role used by the application.

Start the service:

```bash
docker compose up -d
```

Apply the migration:

```bash
pnpm db:migrate
```

The default URLs in `.env.example` match the Compose service. Confirm the
runtime URL is present:

```dotenv
DATABASE_URL=postgres://app_runtime:local-only-runtime-password@127.0.0.1:5432/vanguard_starter
```

Open `/prompts`. You can create and delete prompts, and the records survive a
restart. If `DATABASE_URL` is missing or the database is unreachable, the route
renders a setup or error state instead of crashing the app.

### Reset the local database

```bash
docker compose down -v
docker compose up -d
pnpm db:migrate
```

`down -v` deletes the local volume. Do not use it against data you need.

## Verify the checkout

Run the same checks as CI:

```bash
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
```

Note that this free open-source release does not currently ship with an
automated test suite. You can also verify the production build locally by
running `pnpm start` after `pnpm build`.

## Where to start editing

1. Replace the sample content on `/` and `/dashboard`.
2. Keep or delete the `/prompts` example; it demonstrates the full persistence
   path and is safe to remove with its schema, migration, action, and route.
3. Add product routes under `src/app/(app)/`.
4. Put domain logic in `src/features/` and server-only data access in
   `src/server/`.
5. Use `src/lib/ai` for provider work instead of importing a vendor SDK into
   components.

## Troubleshooting

### Port already in use

Next.js uses port 3000. Start another port with `pnpm dev -- --port 3001`, or
stop the process using the existing port.

### The playground says the provider is not configured

Check that `AI_API_KEY` and `AI_MODEL` are set in `.env` or `.env.local`,
restart the server, and reload the page. `AI_BASE_URL` must be a valid URL.

### The prompts page says the database is not configured

Set `DATABASE_URL`, start PostgreSQL, and run `pnpm db:migrate`. A configured
but unreachable database produces the error state instead of the setup state.

### Formatting fails in CI

Run `pnpm format` locally and commit the result. `pnpm format:check` is
intentionally read-only.

## Next reading

- [Architecture](architecture.md)
- [Configuration](configuration.md)
- [Development](development.md)
- [Deployment](deployment.md)
