# Development

## Requirements

- Node.js 24+
- pnpm 11.20.0
- Optional: PostgreSQL 17 for the prompts example and Drizzle migrations

```bash
corepack enable
pnpm install
pnpm dev
```

## Scripts

| Script              | What it does                               |
| ------------------- | ------------------------------------------ |
| `pnpm dev`          | Next.js development server                 |
| `pnpm build`        | Production build with type checking        |
| `pnpm start`        | Serve the production build                 |
| `pnpm typecheck`    | `next typegen && tsc --noEmit`             |
| `pnpm lint`         | ESLint over the repository                 |
| `pnpm format`       | Prettier write                             |
| `pnpm format:check` | Prettier check                             |
| `pnpm db:generate`  | Generate a Drizzle migration               |
| `pnpm db:migrate`   | Apply pending migrations                   |

> **Note:** The free open-source edition of Vanguard Starter does not currently
> ship with an automated test suite. Add your preferred test runner (such as
> Vitest or Playwright) when adopting this foundation for your product.

## Project conventions

### Server Components first

Pages and layouts are Server Components unless they need browser APIs, state,
or event handlers. Add `'use client'` at the smallest boundary that needs it.
Do not import server-only modules into client components.

`src/lib/ai/config.ts`, `src/lib/env/server.ts`, and `src/server/db/*` import
`server-only`, which prevents accidental client-bundle imports at build time.

### Validate at boundaries

- Validate route handler bodies, server action inputs, and tool arguments with
  Zod.
- Treat model output, URL parameters, and form data as untrusted.
- Return user-safe error messages; keep provider bodies and credentials on the
  server.

Shared schemas live in `src/lib/validation.ts`.

### Keep feature code local

Put product-specific UI and logic under `src/features/<feature>/`. Keep generic
primitives in `src/components/`. Keep server-only data access in `src/server/`.

### Request-time data

`next.config.ts` enables `cacheComponents` and `partialPrefetching`. Use
`await connection()` from `next/server` before reading request-time state such
as environment variables or a database.

The dashboard, playground, and prompts pages set `export const instant = false`
because their primary content is request-time. If you want instant navigation
for a route, move the dynamic read into a child wrapped in `<Suspense>` and
remove the opt-out.

### Styling

Tailwind CSS 4 is configured through `@tailwindcss/turbopack`. Design tokens are
CSS custom properties in `src/app/globals.css`. Use the existing semantic token
classes (`bg-surface`, `text-text-secondary`, `border-border-subtle`,
`text-brand`, and so on) instead of hard-coded colors.

Prettier uses `prettier-plugin-tailwindcss`, so class order is normalized.

## Adding a page

1. Create `src/app/(app)/<route>/page.tsx`.
2. Add metadata with `export const metadata`.
3. Use `PageHeader` and existing primitives for consistency.
4. Add the route to `src/components/layout/app-sidebar.tsx` and the command
   palette if it belongs in the app shell.

Routes in the `(app)` group share the sidebar, topbar, toast provider, loading
skeleton, and error boundary. The group name does not add authentication.

## Adding a database feature

1. Add or edit a table in `src/server/db/schema.ts`.
2. Run `pnpm db:generate` and review the generated SQL in `drizzle/`.
3. Run `pnpm db:migrate` against a local database.
4. Add a repository in `src/server/db/`.
5. Add a server action in `src/app/actions/` with Zod validation.
6. Keep the missing-database state explicit in the UI.

The prompts feature is the reference implementation:

```text
schema.ts → drizzle/0000_*.sql → prompts.ts repository
         → actions/prompts.ts → features/prompts/ → /prompts
```

`getDb()` is lazy. Importing the module must never open a connection, because
the app builds and starts without `DATABASE_URL`.

## Working with the AI layer

### Provider calls

```ts
import { createOpenAICompatibleProvider, getAiConfig } from '@/lib/ai';

const provider = createOpenAICompatibleProvider(getAiConfig());

const result = await provider.complete({
  messages: [{ role: 'user', content: 'Summarize this starter.' }],
});
```

Streaming:

```ts
for await (const event of provider.stream({ messages })) {
  if (event.type === 'text-delta') process.stdout.write(event.text);
}
```

### Structured output

```ts
import { z } from 'zod';
import { generateStructured } from '@/lib/ai';

const { data } = await generateStructured(
  provider,
  { messages },
  z.object({ summary: z.string(), tags: z.array(z.string()).max(5) }),
);
```

This uses JSON mode plus Zod validation. Do not assume a provider supports
strict JSON-schema response formats.

### Tools and agents

```ts
import { createDefaultToolRegistry, runAgent } from '@/lib/ai';

const result = await runAgent({
  provider,
  registry: createDefaultToolRegistry(),
  messages,
  maxSteps: 4,
  maxToolCalls: 8,
});
```

Tools are defined with `defineTool()`. Set `sideEffect: true` for anything that
writes data, sends messages, spends money, or touches an external system, and
pass `approveToolCall` only when a human or policy layer has approved the call.
Approval is not a sandbox; run untrusted tools with least privilege.

### Dependency injection for custom fetch/sleep

`createOpenAICompatibleProvider` accepts optional `fetch` and `sleep`
dependencies via `OpenAICompatibleDependencies` if you want to customize HTTP
transport, logging, or retry timing.

## CI

`.github/workflows/ci.yml` provisions PostgreSQL 17, creates the runtime role,
runs migrations, installs with a frozen lockfile, then runs:

```text
pnpm db:migrate
pnpm typecheck
pnpm lint
pnpm format:check
pnpm build
```

Keep the local commands and CI in sync when adding a new gate.

## Common issues

### A route warns about uncached data

Use `connection()` before request-time reads, then either wrap the dynamic part
in `<Suspense>` or opt the route out with `export const instant = false`.
Document why the route blocks.

### Formatting fails

Run `pnpm format` and commit the result. CI runs `pnpm format:check`.

## Related documents

- [Architecture](architecture.md)
- [Configuration](configuration.md)
- [Deployment](deployment.md)
