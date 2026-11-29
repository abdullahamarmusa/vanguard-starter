# Vanguard Starter

**A free, open-source foundation for building modern SaaS, AI applications, and agentic products.**

Repository: <https://github.com/abdullahamarmusa/vanguard-starter>
License: [MIT](LICENSE)

---

## 1. What Vanguard Starter Is

Vanguard Starter is a clean, minimal Next.js App Router foundation for teams and solo builders shipping AI-assisted web applications and agentic software. It ships a provider-neutral AI boundary, optional PostgreSQL persistence via Drizzle ORM, a token-driven UI system, and PWA support — without locking you into a specific auth provider, billing system, or AI vendor SDK.

The application boots, builds, and runs locally with zero external accounts or API keys. Optional services (AI provider and PostgreSQL) activate when configured and degrade cleanly to explicit setup states when omitted.

## 2. Who Should Use It

- **Solo founders and product engineers** who want a clean Next.js 16 + TypeScript foundation without stripping out someone else's auth, billing, or marketing opinions first.
- **AI application builders** who need a server-only, OpenAI-compatible streaming and structured-output layer without heavy vendor SDK coupling.
- **Agentic product teams** who want Zod-validated tool schemas, bounded execution loops, and explicit side-effect approval hooks as a starting point.

## 3. What You Can Build With It

- AI copilots, internal assistants, and streaming chat tools
- Structured extraction and classification workflows with Zod validation
- Tool-using agentic workflows with human-in-the-loop approval gates
- Multi-route SaaS dashboards and prompt libraries backed by PostgreSQL

## 4. Technology Stack

| Layer            | Technology                                                                 |
| ---------------- | -------------------------------------------------------------------------- |
| Framework        | Next.js 16 (App Router, Cache Components, Turbopack), React 19             |
| Language         | TypeScript (strict mode)                                                   |
| Styling          | Tailwind CSS 4 (`@tailwindcss/turbopack`), CSS custom properties           |
| Validation       | Zod 4                                                                      |
| Database         | Optional PostgreSQL 17 with Drizzle ORM (`postgres` driver) & Drizzle Kit  |
| AI Integration   | Provider-neutral OpenAI-compatible Chat Completions adapter over `fetch`   |
| Icons & Fonts    | `lucide-react`, `@fontsource-variable/plus-jakarta-sans`, `jetbrains-mono` |
| Static Quality   | ESLint 9 (`eslint-config-next`), Prettier 3 (`prettier-plugin-tailwindcss`) |
| PWA              | App Router `manifest.ts`, service worker (`public/sw.js`), offline page    |

## 5. Included Capabilities

- **Routes & UI shell:** Public landing page (`/`), sample dashboard (`/dashboard`), streaming AI playground (`/playground`), PostgreSQL prompt library (`/prompts`), UI kit showcase (`/ui-kit`), and health endpoint (`/api/health`).
- **Provider-neutral AI layer (`src/lib/ai/`):**
  - Streaming chat completions over Server-Sent Events (`POST /api/ai/chat`)
  - Structured JSON output (`generateStructured`) validated with Zod
  - Typed tool definitions (`defineTool`, `ToolRegistry`) with JSON Schema generation via `z.toJSONSchema()`
  - Bounded agent loop (`runAgent`) with step/tool-call limits and explicit approval callbacks for `sideEffect: true` tools
  - Bounded retries (`408`, `429`, `5xx`), per-attempt timeouts, abort signal propagation, and safe public error mapping (`toPublicAiError`)
- **Optional PostgreSQL persistence (`src/server/db/`):**
  - Lazy connection pool (`getDb()`) that never connects at import or build time
  - Example `prompts` table, Drizzle migration (`drizzle/0000_famous_lila_cheney.sql`), repository, and Zod-validated Server Actions
  - Local Docker Compose PostgreSQL 17 setup with separated `app_migrator` and least-privilege `app_runtime` roles
- **Design system & PWA:** Light/dark theme tokens, keyboard-accessible overlays (modal, drawer, command palette, toast), dependency-free SVG charts, and production-only service worker with static-asset-only caching.

## 6. Features Intentionally Excluded

Vanguard Starter is a reusable technical foundation, not a turnkey commercial SaaS. The following are **intentionally excluded** so you can choose the stack that fits your product:

- **Authentication is not included** — no sign-in, sign-up, sessions, OAuth, RBAC, or multi-tenant isolation.
- **Billing and subscription management are not included** — no Stripe, checkout flows, plans, or webhooks.
- **Transactional email and newsletter integrations are not included** — no SMTP, Resend, or marketing email wiring.
- **AI provider credentials are not included** — developers must configure their own `AI_API_KEY`, `AI_MODEL`, and endpoint.
- **External infrastructure may require separate accounts** — hosted PostgreSQL, AI API providers, and cloud deployment platforms are provisioned separately by you.
- **No test suite is currently included in this free release** — unit, integration, and end-to-end test frameworks (such as Vitest or Playwright) are not shipped; see [Limitations](#18-limitations).
- **No production rate limiting, abuse controls, or durable agent queue** — add these before exposing public endpoints.

## 7. Prerequisites

- **Node.js** 24 or newer
- **pnpm** `11.20.0` (enable via `corepack enable`)
- **Optional:** Docker Desktop or PostgreSQL 17 (only if using the `/prompts` persistence example and `pnpm db:migrate`)
- **Optional:** An OpenAI-compatible API key and model name (only if using `/playground` and `/api/ai/chat`)

## 8. Installation

```bash
git clone https://github.com/abdullahamarmusa/vanguard-starter.git
cd vanguard-starter
corepack enable
pnpm install
```

## 9. Environment Configuration

Every environment variable is optional for booting and building the app. Copy `.env.example` to `.env` when you want to enable PostgreSQL or an AI provider:

```bash
cp .env.example .env
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Key variables (see [docs/configuration.md](docs/configuration.md) for the complete reference):

| Variable                 | Purpose                                                           | Required |
| ------------------------ | ----------------------------------------------------------------- | -------- |
| `AI_PROVIDER`            | Adapter identifier (`openai-compatible`)                          | No       |
| `AI_BASE_URL`            | Base URL for Chat Completions (default `https://api.openai.com/v1`) | No       |
| `AI_API_KEY`             | Server-only Bearer API key for your AI provider                   | No       |
| `AI_MODEL`               | Model identifier (required alongside `AI_API_KEY` for AI routes)  | No       |
| `AI_TEMPERATURE`         | Sampling temperature (`0`–`2`, default `0.7`)                     | No       |
| `AI_MAX_OUTPUT_TOKENS`   | Max completion tokens (`1`–`100000`, default `1024`)              | No       |
| `AI_TIMEOUT_MS`          | Per-request timeout in ms (`1000`–`300000`, default `60000`)      | No       |
| `AI_MAX_RETRIES`         | Retry count for `408`/`429`/`5xx` (`0`–`5`, default `2`)          | No       |
| `DATABASE_URL`           | Runtime PostgreSQL connection string (`app_runtime`)              | No       |
| `MIGRATION_DATABASE_URL` | Schema-owner connection string for `pnpm db:migrate`              | No       |

Never commit `.env` or `.env.local` files, and never expose server secrets with `NEXT_PUBLIC_`.

## 10. Local Development

Start the Next.js development server:

```bash
pnpm dev
```

Open <http://localhost:3000>.

- `/` — Landing page and project scope
- `/dashboard` — Sample dashboard with illustrative metrics and runtime environment status
- `/playground` — Streaming AI chat (renders configuration instructions until `AI_API_KEY` and `AI_MODEL` are set)
- `/prompts` — PostgreSQL-backed prompt library (renders setup state until `DATABASE_URL` is configured)
- `/ui-kit` — Design system primitives and interactive overlay examples
- `/api/health` — JSON health check reporting `database` and `ai` status
- `/api/ai/chat` — Validated Server-Sent Events chat route

## 11. Database Setup (Optional)

If you want to run the `/prompts` persistence example locally:

1. Ensure `.env` has the local PostgreSQL settings from `.env.example`.
2. Start PostgreSQL 17 with Docker Compose:

   ```bash
   docker compose up -d
   ```

3. Apply the Drizzle migration:

   ```bash
   pnpm db:migrate
   ```

4. Restart `pnpm dev` and visit <http://localhost:3000/prompts>.

`docker/postgres/init/01-runtime-role.sql` initializes a least-privilege `app_runtime` role for runtime queries while `app_migrator` owns migrations.

## 12. Available Package Scripts

| Script              | Description                                              |
| ------------------- | -------------------------------------------------------- |
| `pnpm dev`          | Start the Next.js development server (`next dev`)        |
| `pnpm build`        | Build the production application (`next build`)          |
| `pnpm start`        | Serve the production build (`next start`)                |
| `pnpm typecheck`    | Generate Next.js route types and run `tsc --noEmit`      |
| `pnpm lint`         | Run ESLint across the repository (`eslint .`)            |
| `pnpm format`       | Format files with Prettier (`prettier --write .`)        |
| `pnpm format:check` | Verify Prettier formatting without modifying files       |
| `pnpm db:generate`  | Generate SQL migrations from `src/server/db/schema.ts`   |
| `pnpm db:migrate`   | Apply pending migrations using `MIGRATION_DATABASE_URL`  |

## 13. Production Build

Verify types, linting, formatting, and the production build before deploying:

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
pnpm start
```

The build succeeds without `DATABASE_URL`, `AI_API_KEY`, or `AI_MODEL` set.

## 14. Deployment

Vanguard Starter produces a standard Next.js production output compatible with Node.js 24+ hosts, containers, and Next.js-aware platforms.

Before exposing a deployment to public traffic:

1. Provide `DATABASE_URL` and AI credentials via your platform's secret manager at runtime (not baked into images).
2. Run `MIGRATION_DATABASE_URL=... pnpm db:migrate` as a release step before starting the updated app.
3. Add authentication, authorization, rate limiting, token quotas, and security headers (`CSP`, `HSTS`, `X-Frame-Options`, `Referrer-Policy`) at your proxy or middleware layer.
4. Disable proxy buffering for `/api/ai/chat` (`X-Accel-Buffering: no`) so Server-Sent Events stream smoothly.

See [docs/deployment.md](docs/deployment.md) for detailed production guidance.

## 15. Project Structure

```text
.github/workflows/ci.yml   CI workflow (install, migrate, typecheck, lint, format, build)
docker/postgres/init/      PostgreSQL runtime role initialization script
docs/                      Guides (getting-started, architecture, configuration, development, deployment)
drizzle/                   Generated PostgreSQL SQL migration and Drizzle metadata
public/                    PWA icons, service worker (sw.js), and offline fallback
src/
  app/
    (app)/                 App shell routes (dashboard, playground, prompts, ui-kit)
    actions/               Zod-validated Server Actions
    api/ai/chat/           Streaming SSE chat route handler
    api/health/            Liveness & optional-service status handler
    layout.tsx             Root layout, fonts, metadata, theme bootstrap
    manifest.ts            PWA web app manifest
    page.tsx               Public landing page
  components/
    charts/                Dependency-free SVG charts
    layout/                App shell, sidebar, topbar, command palette
    shared/                Shared page header and code block
    ui/                    Reusable UI primitives
  features/                Route-level client features (playground, prompts, ui-kit)
  hooks/                   Client React hooks
  lib/
    ai/                    Provider interface, OpenAI-compatible adapter, structured output, tools, agent
    env/                   Server-only environment validation
    constants.ts           App identity and documentation URLs
    validation.ts          Shared Zod request/form schemas
  server/db/               Lazy Drizzle client, schema, and prompt repository
```

## 16. AI Provider Customization

Application code depends on the `ChatProvider` interface in `src/lib/ai/types.ts` (`complete` and `stream`), rather than a vendor SDK:

- **Use any OpenAI-compatible endpoint:** Set `AI_BASE_URL`, `AI_API_KEY`, and `AI_MODEL` in `.env` (for example OpenAI, OpenRouter, or a local `/v1` server).
- **Add a custom provider:** Implement `ChatProvider` in `src/lib/ai/` for Anthropic, Google Gemini, or an internal gateway, keeping credentials behind `import 'server-only'`.
- **Structured output:** Use `generateStructured(provider, request, zodSchema)` in `src/lib/ai/structured.ts` for JSON-mode responses validated against Zod schemas.

## 17. Agentic Application Extension Points

The `src/lib/ai/` module provides building blocks for tool-using agents:

- **Define tools (`src/lib/ai/tools.ts`):** Register Zod-validated tools with `defineTool({ name, description, inputSchema, sideEffect, execute })` and `ToolRegistry`.
- **Run bounded loops (`src/lib/ai/agent.ts`):** Call `runAgent({ provider, registry, messages, maxSteps, maxToolCalls, approveToolCall })` to enforce step limits (`maxSteps`, default `4`), tool-call limits (`maxToolCalls`, default `8`), and result truncation.
- **Side-effect approval:** Any tool marked `sideEffect: true` is denied by default unless `approveToolCall` returns `true`.

## 18. Limitations

- **No automated test suite in this free release:** Unit, integration, and browser tests are not included; add your own test coverage for business logic and critical flows.
- **Public demo routes:** `/playground`, `/prompts`, `/api/ai/chat`, and prompt Server Actions have no built-in authentication, rate limiting, or spend caps.
- **Not a durable agent runtime:** `runAgent` runs in-memory within a single request lifecycle (no job queue, checkpointing, or replay).
- **Tool approval is policy, not sandboxing:** Approved tools run with the Node.js server's privileges; never execute untrusted model output as code, SQL, or shell commands.
- **Illustrative dashboard metrics:** The numbers on `/dashboard` are static examples, not live analytics.

## 19. Contributing

Contributions that improve clarity, fix bugs, or strengthen documentation without adding vendor lock-in or commercial bloat are welcome:

1. Fork the repository and create a feature branch from `main`.
2. Keep changes focused and preserve the auth-free, optional-services design.
3. Run `pnpm typecheck`, `pnpm lint`, `pnpm format:check`, and `pnpm build` before opening a pull request.

## 20. License

Vanguard Starter is free, open-source software licensed under the [MIT License](LICENSE).
