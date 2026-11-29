# Security audit

**Date:** 2026-11-29
**Scope:** repository secrets, authentication boundaries, input handling, AI
boundary, database access, PWA caching, headers, and dependencies.

This is a static review and command-based audit, not a penetration test. The
starter intentionally has no authentication; that is a product boundary and a
deployment blocker, not an accidental omission.

## Threat model

The relevant assets are:

- the AI provider key and database credentials;
- the ability to spend provider tokens;
- prompt rows in PostgreSQL;
- the server process and its network access;
- the browser session and cached static assets.

The default deployment is a public demo. Anyone who can reach the app can call
the AI route and the prompt write actions. Do not expose it to untrusted users
without adding authentication, authorization, quotas, and abuse controls.

## Secret scan

Commands and patterns used:

```text
git ls-files | Select-String '^\.env'
rg-like search for sk-..., api_key=..., password=..., private key blocks
inspection of .env.example, compose.yaml, CI, and test fixtures
```

Results:

- No `.env` file is tracked. `.gitignore` ignores `.env*` except `.env.example`.
- `.env.example` contains local-only placeholders, not live credentials.
- CI contains ephemeral PostgreSQL passwords for the PostgreSQL service.
- `docker/postgres/init/01-runtime-role.sql` uses a psql variable for the
  password; it does not contain a real password.
- No private key blocks or provider API keys were found in the working tree or
  Git history.
- No history rewrite was needed because no live secret was found in the tracked
  tree.

If a real credential is ever committed, rotate it first, then decide whether
history rewriting is necessary. This audit did not rewrite history.

## Authentication and authorization

Removed in the cleanup:

- NextAuth and the Drizzle adapter;
- login, sign-in, sign-up, password reset, email verification, and onboarding;
- session helpers, membership checks, tenant helpers, and auth middleware;
- account, organization, member, and billing routes.

Remaining public surface:

| Surface              | Access               | Risk                                                  |
| -------------------- | -------------------- | ----------------------------------------------------- |
| `/playground`        | Public               | Can spend provider tokens if configured               |
| `POST /api/ai/chat`  | Public               | Same; no rate limit or auth                           |
| `/prompts`           | Public               | Lists stored prompts                                  |
| `createPromptAction` | Public server action | Anyone can insert prompts                             |
| `deletePromptAction` | Public server action | Anyone can delete prompts by UUID                     |
| `/api/health`        | Public               | Reveals configured/not-configured status, not secrets |

The `(app)` route group is a layout convention, not an auth boundary. Adding a
session layer is the first production task. Server actions and the AI route
must enforce authorization, not just hide UI.

## Server/client boundary

- `src/lib/ai/config.ts`, `src/lib/env/server.ts`, and `src/server/db/*` import
  `server-only`. Importing them into a client component fails the build.
- The AI key is read on the server and sent only to the provider.
- `getAiConfigSummary()` exposes provider name, model, and configured status. It
  does not expose the key or base URL.
- `toPublicAiError()` strips provider response bodies and credentials from API
  and UI errors.
- The theme bootstrap script is a static string in `src/app/layout.tsx`; no user
  input is passed to `dangerouslySetInnerHTML`.
- Chat messages and prompt bodies are rendered as text by React; they are not
  injected as HTML.

## Input validation and abuse limits

| Input              | Validation                                               |
| ------------------ | -------------------------------------------------------- |
| Chat body          | Zod: 1–30 messages, 1–6,000 characters each, 30,000 total |
| Prompt create      | Zod: title 1–120, body 1–8,000, trimmed                  |
| Prompt delete      | Zod UUID                                                 |
| Tool arguments     | JSON parse plus the tool's Zod schema                         |
| Environment        | Zod with bounded numeric ranges                               |
| Provider responses | Zod wire schemas; invalid shapes become typed errors          |

Limits that are missing:

- No proxy-level request body limit in this repository. Add one before public
  exposure; schema validation happens after the body is parsed.
- No per-user or per-IP rate limit.
- No token/cost quota.
- No moderation or abuse classification.
- No request timeout at the reverse proxy by default; set one above
  `AI_TIMEOUT_MS`.

## AI boundary

- **SSRF:** `AI_BASE_URL` is operator-controlled environment, not a user-supplied
  URL. There is no arbitrary URL fetch endpoint.
- **Prompt injection:** treated as untrusted text. The system prompt is not a
  security control. Tool calls are validated, and side-effect tools require
  explicit approval.
- **Tool execution:** `defineTool()` validates input before `execute`.
  `sideEffect: true` tools are denied unless `approveToolCall` returns true.
  Results are truncated to 8,000 characters. The loop defaults to 4 steps and 8
  tool calls.
- **Approval is not a sandbox:** an approved tool runs with the server's
  privileges. Run tools with least privilege and do not execute model-provided
  code, SQL, or shell commands.
- **No durable runtime:** no queue, idempotency, retry of completed side effects,
  or persistence. A crash can leave an approved action partially applied.
- **No provider body leakage:** provider errors are kept server-side; public
  messages are generic.

The chat route does not expose tools to the model. It streams text only. The
agent loop is a library example, not wired into the public route.

## Database security

- `DATABASE_URL` is server-only and is read at request time.
- Drizzle uses parameterized queries; the only raw SQL is the static
  `select 1` health check.
- `app_runtime` is a least-privilege login role: no superuser, no createdb, no
  createrole, no inherit, no bypassrls.
- `app_runtime` receives `CONNECT`, schema `USAGE`, and table DML through default
  privileges. It does not own tables or run migrations.
- `MIGRATION_DATABASE_URL` is used only by Drizzle Kit and should be a separate
  secret from the runtime URL.
- Compose publishes PostgreSQL on `127.0.0.1:5432`, not all interfaces.
- A missing `DATABASE_URL` disables persistence; an unreachable configured
  database returns `degraded` from `/api/health` and an error state in the UI.

Prompt rows are not encrypted at the application layer. Use database encryption,
access controls, and a retention policy appropriate to your data.

## PWA and caching

- The service worker caches only the offline page, manifest, and icons.
- It does not cache navigations, page data, API responses, AI streams,
  cross-origin requests, or requests with an `Authorization` header.
- Navigations are network-first with an offline fallback.
- `/sw.js` is served with `no-cache, no-store, must-revalidate`.
- The cache name is versioned. Bump it when cached assets change.

No user or model data is written to the cache.

## HTTP headers

`next.config.ts` currently sets only:

- `Cache-Control` for `/sw.js`
- `X-Content-Type-Options: nosniff` for `/sw.js`

Not configured in the repository:

- Content-Security-Policy
- Strict-Transport-Security
- X-Frame-Options or frame-ancestors
- Referrer-Policy
- Permissions-Policy

Add these at the reverse proxy or in `next.config.ts` before production. A CSP
must account for the inline theme script or replace it with a nonce/hash.

## CSRF

Next.js applies its built-in Server Action origin checks. This repository does
not implement a custom CSRF token. That is not a substitute for authentication:
once sessions exist, review SameSite cookies, origin checks, and any
cross-origin deployment topology.

## Logging and privacy

- Database failures are logged with `console.error` on the prompts page and in
  server actions.
- Provider errors are mapped to safe public messages.
- Chat history is kept in browser memory only and is not persisted by the app.
- Prompt rows are persisted when PostgreSQL is configured.
- There is no structured audit log, request ID, or redaction policy.

For production, add structured logging with secret redaction, avoid logging
message bodies by default, and define retention for prompts and provider logs.

## Dependency security

```text
$ pnpm audit --prod
No known vulnerabilities found

$ pnpm audit
1 moderate vulnerability: esbuild <=0.24.2 via drizzle-kit's legacy loader
```

The advisory is development-only (`drizzle-kit > @esbuild-kit/esm-loader > @esbuild-kit/core-utils > esbuild`). No production dependency advisory was
found.

## Findings

| Severity | Finding                                                 | Status                                                |
| -------- | ------------------------------------------------------- | ----------------------------------------------------- |
| High     | AI route and prompt writes are unauthenticated          | Accepted starter boundary; add auth before public use |
| High     | No rate limiting, quotas, or cost controls              | Open; required before public AI exposure              |
| Medium   | No CSP, HSTS, frame, referrer, or permissions headers   | Open; add at proxy or config                          |
| Medium   | No structured audit logging or retention policy         | Open; product decision                                |
| Medium   | No proxy-level request body limit                       | Open; add at the edge                                 |
| Low      | No custom CSRF token; relies on framework origin checks | Review when sessions are added                        |
| Low      | Dev-only esbuild advisory                               | Open; monitor Drizzle Kit upstream                    |
| Info     | No tracked secrets or private keys found                | Verified                                              |
| Info     | Auth and tenant dependencies removed                    | Verified                                              |
| Info     | PWA does not cache page/API/AI data                     | Verified                                              |
| Info     | Database runtime role is least-privilege                | Verified in compose/CI                                |

## Pre-production checklist

1. Add authentication and per-user authorization.
2. Add rate limits, quotas, and spend caps for AI.
3. Add request body limits and proxy timeouts.
4. Add security headers and a CSP.
5. Add structured logging, redaction, and retention.
6. Review the agent approval model and run tools with least privilege.
7. Use a secret manager and rotate credentials.
8. Re-run `pnpm audit --prod`, add and run your product test suite, and run a penetration test.
9. Publish privacy and data-retention terms for prompts and chat content.

## Verification

- `pnpm audit --prod` — no known vulnerabilities.
- `pnpm audit` — one moderate dev-only advisory (`esbuild` under `drizzle-kit`).
- Static secret scan across working tree and Git history — no tracked `.env` or live secrets found.
- The free open-source release does not currently include an automated test suite.
