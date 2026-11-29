# Deployment

The starter produces a standard Next.js production build. It does not include a
Dockerfile, a managed platform configuration, or an authentication layer. The
guidance below describes the runtime contract you need to provide.

## Build and run

```bash
pnpm install --frozen-lockfile
pnpm build
pnpm start
```

`pnpm start` serves the build on port 3000 by default. Set `PORT` and
`HOSTNAME` if your platform expects them, or bind explicitly:

```bash
pnpm start -- --hostname 0.0.0.0 --port 3000
```

Node.js 24 or newer is required. The build does not need a database or AI
credentials.

## Runtime environment

Set these on the running service, not only during the image build:

| Variable       | Required        | Notes                                                 |
| -------------- | --------------- | ----------------------------------------------------- |
| `DATABASE_URL` | No              | Enables the prompts example and database health check |
| `AI_API_KEY`   | No              | Enables the playground and chat endpoint              |
| `AI_MODEL`     | No              | Required with the API key                             |
| `AI_BASE_URL`  | No              | Defaults to the OpenAI API                            |
| `NODE_ENV`     | Set by platform | Use `production`                                      |

See [Configuration](configuration.md) for all AI and database settings.

Use a secret manager for `AI_API_KEY`, `DATABASE_URL`, and
`MIGRATION_DATABASE_URL`. Do not bake secrets into a container image or expose
them with a `NEXT_PUBLIC_` prefix.

## Database migrations

Run migrations as a separate deploy step with the schema-owner URL:

```bash
MIGRATION_DATABASE_URL=... pnpm db:migrate
```

Then start or restart the application with the runtime URL:

```dotenv
DATABASE_URL=postgres://app_runtime:...@host:5432/database
```

Recommended order:

1. Back up the database.
2. Review the generated SQL in `drizzle/`.
3. Apply migrations.
4. Deploy the application.
5. Check `/api/health`.

The runtime role should not own tables or have DDL privileges. The local Compose
setup and CI both create `app_runtime` with DML-only grants. Reproduce that
model in production.

Drizzle migrations are forward-only in normal operation. For destructive
changes, use an expand/contract sequence: add compatible columns, deploy code
that writes both shapes, backfill, then remove the old shape in a later release.

## Reverse proxy and streaming

`/api/ai/chat` returns `text/event-stream` and sets `X-Accel-Buffering: no`.
Your proxy must not buffer that response. For Nginx:

```nginx
proxy_buffering off;
proxy_read_timeout 120s;
```

Set the read timeout above `AI_TIMEOUT_MS` plus retry time. If the proxy closes
the connection, the route aborts the provider request.

Do not cache `/api/ai/chat` or `/api/health`. Both are dynamic and user-specific
or status-specific.

## Health checks

`GET /api/health` returns JSON:

```json
{
  "status": "ok",
  "timestamp": "2026-01-01T00:00:00.000Z",
  "checks": {
    "database": "not_configured",
    "ai": "not_configured"
  }
}
```

- `database`: `ok`, `not_configured`, or `error`
- `ai`: `configured` or `not_configured`
- `status`: `ok` unless a configured database is unreachable, then `degraded`

The endpoint returns HTTP 200 in both cases so a missing optional service does
not fail liveness. Monitor the JSON body, or add a stricter readiness endpoint
for your platform.

## PWA

- The service worker is registered only in production.
- `/sw.js` is served with `Cache-Control: no-cache, no-store, must-revalidate`.
- The worker caches only the offline page, manifest, and icons.
- Page data, API responses, and AI streams are never cached.
- When you change cached static assets, bump `CACHE_NAME` in `public/sw.js` so
  old clients receive the new offline experience.

The PWA is not an offline data layer. Do not add API or page caching without
reviewing the privacy and staleness implications.

## Security checklist

This starter does **not** include authentication or authorization. Before
exposing it publicly:

- Add authentication and per-user authorization for `/playground`,
  `/api/ai/chat`, `/prompts`, and all write actions.
- Add rate limiting and quotas for AI requests. The current route has none.
- Add request size limits at the proxy in addition to Zod validation.
- Add abuse controls, moderation, and logging appropriate to your product.
- Serve over HTTPS and set security headers (CSP, HSTS, frame ancestors,
  referrer policy) at the proxy or in `next.config.ts`.
- Keep `DATABASE_URL` on the least-privilege role and restrict network access.
- Rotate credentials and review provider retention settings.
- Add a privacy policy and data-retention policy for prompts and chat content.
- Review the agent approval model before enabling side-effect tools. Approval
  is not process isolation.

## Scaling notes

- The database pool is capped at 10 connections per process. Account for the
  number of instances when sizing PostgreSQL.
- There is no shared rate-limit store. In-memory limits would be per instance;
  use Redis or your platform's edge controls for a real quota.
- Chat history lives in browser memory and is not persisted. Horizontal scaling
  does not require session affinity for the current features.
- Server actions and route handlers are stateless apart from the database pool.
- The AI route streams directly from the provider; long requests count against
  your platform's function or connection timeout.

## Rollback

1. Stop routing traffic to the new version.
2. Deploy the previous application build.
3. Roll back the database only with a reviewed, reversible migration. Prefer
   expand/contract changes that keep the previous application compatible.

Never edit an applied migration in a shared environment. Add a new migration.

## Platform notes

The build output is a normal Next.js server. It can run on a Node host, a
container platform, or a Next.js-aware platform. This repository verifies
TypeScript, ESLint, formatting, and `pnpm build` in CI; it does not ship a
tested platform-specific configuration.
