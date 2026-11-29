# Architecture

Vanguard Starter is a TypeScript modular monolith built on the Next.js App
Router. It favors small, explicit modules over generated abstractions, and it
keeps optional infrastructure optional at runtime.

## System shape

```text
Browser
  │
  ├── Server Components (default)
  │     ├── landing, dashboard, prompts, UI kit
  │     └── request-time configuration and database reads
  │
  ├── Client Components (only where interaction requires it)
  │     ├── playground streaming client
  │     ├── command palette, theme toggle, PWA controls
  │     └── dialogs, drawers, toasts
  │
  └── Route handlers
        ├── POST /api/ai/chat  → AI boundary → provider
        └── GET  /api/health   → configuration and database checks

Server-only modules
  ├── src/lib/ai         provider-neutral AI boundary
  ├── src/lib/env        environment validation
  ├── src/server/db      lazy PostgreSQL access and repositories
  └── src/app/actions    validated server actions
```

There is no authentication layer, tenant model, billing integration, background
queue, or durable agent runtime. Those are deliberate product decisions, not
missing wiring.

## Rendering model

- **Server Components are the default.** Pages and data access run on the
  server unless a file declares `'use client'`.
- **Client boundaries are narrow.** The playground, overlays, theme controls,
  PWA controls, and command palette are client components. They receive only
  the data they need.
- **Cache Components are enabled.** `next.config.ts` sets `cacheComponents` and
  `partialPrefetching`. Request-time reads use `connection()` from
  `next/server`.
- **Three demo routes opt out of instant navigation.** `/dashboard`,
  `/playground`, and `/prompts` set `export const instant = false` because
  their primary content depends on request-time environment or database state.
  This is the documented Next.js escape hatch, not a global default. Remove it
  route by route if you wrap the dynamic sections in `<Suspense>`.
- **Loading and error boundaries exist at the app-group level.** The `(app)`
  route group provides a shared skeleton and error boundary.

## Route map

| Route          | Rendering             | Notes                                     |
| -------------- | --------------------- | ----------------------------------------- |
| `/`            | Static                | Landing page; no secrets or runtime reads |
| `/dashboard`   | Blocking request-time | Sample data plus environment status       |
| `/playground`  | Blocking request-time | Reads provider configuration              |
| `/prompts`     | Blocking request-time | Optional database read                    |
| `/ui-kit`      | Static                | Client overlay demos                      |
| `/api/health`  | Dynamic               | Database and AI configuration checks      |
| `/api/ai/chat` | Dynamic               | Validated SSE streaming endpoint          |

## Directory structure

```text
src/
  app/
    (app)/                 Authenticated-looking shell, but no auth is included
      dashboard/
      playground/
      prompts/
      ui-kit/
    actions/               Server actions, validated with Zod
    api/ai/chat/           Streaming chat route handler
    api/health/            Status route handler
    layout.tsx             Fonts, metadata, theme bootstrap
    manifest.ts            PWA manifest
    page.tsx               Public landing page
  components/
    charts/                Dependency-free SVG charts
    layout/                App shell, sidebar, topbar, command palette
    shared/                Page header and code block
    ui/                    Buttons, cards, inputs, overlays, tables
  features/
    playground/            Streaming chat client
    prompts/               Prompt manager and unavailable states
    ui-kit/                Overlay demonstrations
  hooks/                   Focus trap and media query hooks
  lib/
    ai/                    Provider interface, adapter, agent, tools
    env/                   Server environment validation
    constants.ts           App name, repository URL, documentation links
    utils.ts               Class-name helper
    validation.ts          Shared Zod schemas
  server/
    db/                    Lazy Drizzle client, schema, repositories
```

## AI boundary

The AI layer is split so that application code depends on interfaces, not a
vendor SDK.

```text
ChatProvider (types.ts)
  ├── complete(request) → ChatResult
  └── stream(request)   → AsyncGenerator<ChatStreamEvent, ChatResult>

createOpenAICompatibleProvider(config)
  ├── builds OpenAI Chat Completions requests
  ├── parses non-streaming and SSE responses
  ├── assembles streamed tool calls
  ├── retries 408/429/5xx with bounded backoff
  ├── applies timeouts and caller aborts
  └── maps failures to typed AiError subclasses
```

Key properties:

- **One wire protocol.** The adapter speaks OpenAI-compatible Chat Completions
  over `fetch`. It does not bundle vendor SDKs.
- **Server-only configuration.** `src/lib/ai/config.ts` imports `server-only`
  and validates environment variables with Zod. The browser receives only a
  safe summary.
- **Streaming.** The route handler converts provider deltas into SSE events
  (`delta`, `done`, `error`) and sets `Cache-Control: no-cache`.
- **Structured output.** `generateStructured()` requests JSON mode and validates
  the parsed text with Zod. It does not assume strict JSON-schema response
  formats, which vary between compatible providers.
- **Tool calls.** Tool definitions are generated from Zod schemas with
  `z.toJSONSchema()`. The agent loop parses arguments, validates them, and
  returns validation errors to the model instead of executing them.
- **Approval gates.** Tools marked `sideEffect: true` are denied unless the
  caller supplies `approveToolCall`. The default is denial.
- **Limits.** The agent loop defaults to 4 provider calls and 8 tool executions,
  truncates tool results, and stops with `max_steps` or `tool_call_limit`.
- **Errors.** Public errors never include provider response bodies or
  credentials.

### What the AI layer is not

- Not a production gateway: there is no authentication, rate limiting, quota,
  moderation, request logging, or cost attribution.
- Not a durable agent runtime: no queue, scheduler, persistence, resumability,
  or idempotency for side effects.
- Not a sandbox: tool approval is a policy boundary, not process isolation.
- Not provider-complete: only OpenAI-compatible Chat Completions is implemented.
  Provider-specific features are intentionally out of scope.

## Persistence

PostgreSQL is genuinely used, but it is optional.

```text
src/server/db/schema.ts     prompts table
src/server/db/index.ts      lazy pool + DatabaseNotConfiguredError + health check
src/server/db/prompts.ts    list/create/delete repository
src/app/actions/prompts.ts  validated server actions
src/app/(app)/prompts/      list, create, delete UI
drizzle/                    generated SQL migration
```

`getDb()` does not connect at import time. It creates one pooled `postgres`
client per process on first use. If `DATABASE_URL` is absent, it throws a typed
`DatabaseNotConfiguredError`, which the UI converts into a setup state.

The migration creates one table:

```sql
CREATE TABLE "prompts" (
  "id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
  "title" text NOT NULL,
  "body" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL
);
CREATE INDEX "prompts_created_at_idx" ON "prompts" USING btree ("created_at");
```

Database roles are separated:

- `app_migrator` owns the schema and runs Drizzle Kit.
- `app_runtime` has `CONNECT`, `USAGE` on `public`, and table DML granted through
  default privileges. It is not a superuser and cannot create roles or databases.

## Design system and theme

`src/app/globals.css` defines CSS custom properties for surfaces, text, borders,
brand, status colors, and charts. The default theme is light; adding the `dark`
class to `<html>` switches tokens. A small inline script applies the stored
preference before paint, and `ThemeToggle` synchronizes with it.

The UI primitives are local components, not a component library. They cover the
common cases used by the starter and are intentionally easy to replace.

## PWA

- `src/app/manifest.ts` generates the manifest.
- `public/sw.js` caches only the offline page, manifest, and icons.
- Navigations are network-first; offline navigations fall back to
  `/offline.html`.
- API requests, non-GET requests, cross-origin requests, and requests with an
  `Authorization` header are never cached.
- The service worker is registered only in production.
- `next.config.ts` sends `no-cache, no-store, must-revalidate` for `/sw.js`.

The PWA is a convenience layer, not an offline-first data store. No page data or
AI responses are cached.

## Extension points

| Need                 | Start here                                                  |
| -------------------- | ----------------------------------------------------------- |
| Add a product route  | `src/app/(app)/<route>/page.tsx`                            |
| Add a domain feature | `src/features/<feature>/` plus server-only data access      |
| Add a table          | `src/server/db/schema.ts`, then `pnpm db:generate`          |
| Add a tool           | `defineTool()` in `src/lib/ai/tools.ts`                     |
| Add a provider       | Implement `ChatProvider` and keep config server-only        |
| Add an API route     | `src/app/api/<name>/route.ts` with Zod validation           |
| Add a UI primitive   | `src/components/ui/` and document it in `/ui-kit`           |
| Add auth             | Add a real session layer before exposing AI or write routes |

## Related documents

- [Configuration](configuration.md)
- [Development](development.md)
- [Deployment](deployment.md)
- [Security audit](audit/SECURITY_AUDIT.md)
