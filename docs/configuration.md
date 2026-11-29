# Configuration

Every setting is optional. The starter has safe defaults and renders setup
states when an optional service is missing.

## Environment files

| File           | Used by                              | Committed |
| -------------- | ------------------------------------ | --------- |
| `.env.example` | Documentation and local bootstrap    | Yes       |
| `.env`         | Drizzle Kit, Docker Compose, Next.js | No        |
| `.env.local`   | Next.js local overrides              | No        |

Next.js loads `.env` and `.env.local`; `.env.local` takes precedence. Drizzle
Kit and Docker Compose read `.env`, so keep shared local values there. All
`.env*` files are ignored except `.env.example`.

Never commit real credentials. The values in `.env.example` are local-only
placeholders.

## Application

No application-specific variables are required.

| Variable   | Default        | Notes                                  |
| ---------- | -------------- | -------------------------------------- |
| `NODE_ENV` | Set by Next.js | `development`, `test`, or `production` |

## AI provider

The adapter targets the OpenAI Chat Completions wire format. Set both
`AI_API_KEY` and `AI_MODEL` to enable it; otherwise the app reports
`missing_credentials`.

| Variable               | Default                     | Validation         | Notes                               |
| ---------------------- | --------------------------- | ------------------ | ----------------------------------- |
| `AI_PROVIDER`          | `openai-compatible`         | Literal value      | Only this adapter is implemented    |
| `AI_BASE_URL`          | `https://api.openai.com/v1` | Valid URL          | Trailing slashes are removed        |
| `AI_API_KEY`           | unset                       | Non-empty when set | Server-only; sent as a Bearer token |
| `AI_MODEL`             | unset                       | Non-empty when set | One model per process               |
| `AI_TEMPERATURE`       | `0.7`                       | 0–2                | Can be overridden per request       |
| `AI_MAX_OUTPUT_TOKENS` | `1024`                      | 1–100,000          | Sent as `max_tokens`                |
| `AI_TIMEOUT_MS`        | `60000`                     | 1,000–300,000      | Per HTTP attempt                    |
| `AI_MAX_RETRIES`       | `2`                         | 0–5                | Retries 408, 429, and 5xx           |

### OpenAI

```dotenv
AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=sk-...
AI_MODEL=gpt-4.1-mini
```

### Another compatible endpoint

```dotenv
AI_BASE_URL=https://openrouter.ai/api/v1
AI_API_KEY=...
AI_MODEL=your-model-id
```

The endpoint must accept `POST {AI_BASE_URL}/chat/completions` with a Bearer
token and return OpenAI-shaped choices and usage. Streaming must use
server-sent events. Provider-specific request fields are not sent.

### Local OpenAI-compatible servers

Point `AI_BASE_URL` at the server's `/v1` endpoint. Many local servers ignore
the API key but still require a non-empty value because the adapter always sends
an `Authorization` header:

```dotenv
AI_BASE_URL=http://127.0.0.1:11434/v1
AI_API_KEY=local
AI_MODEL=your-local-model
```

Check your server's compatibility notes; this repository does not bundle a
local model runtime.

### Behaviour when configuration is invalid

- `getAiConfigSummary()` catches validation errors and reports
  `invalid_configuration`.
- `/api/ai/chat` returns a typed `503` error without echoing environment values.
- The playground shows an actionable setup state.
- `readAiConfig()` throws `AiConfigurationError` when a value fails validation;
  it returns `null` only when the key or model is missing.

### What is not configurable

- No per-request model override; `AI_MODEL` applies to the whole process.
- No vendor SDK, organization header, or provider-specific options.
- No automatic provider failover.
- No strict JSON-schema response format; structured output uses JSON mode plus
  Zod validation.

## PostgreSQL

The runtime only needs `DATABASE_URL`. The other variables support local
Compose and migrations.

| Variable                 | Required by | Default in example | Notes                                       |
| ------------------------ | ----------- | ------------------ | ------------------------------------------- |
| `DATABASE_URL`           | App runtime | `app_runtime` URL  | Application DML role                        |
| `MIGRATION_DATABASE_URL` | Drizzle Kit | `app_migrator` URL | Schema owner; never expose to the app       |
| `POSTGRES_DB`            | Compose     | `vanguard_starter` | Database name                               |
| `POSTGRES_USER`          | Compose     | `app_migrator`     | Image superuser equivalent and schema owner |
| `POSTGRES_PASSWORD`      | Compose     | local placeholder  | Migration role password                     |
| `POSTGRES_APP_PASSWORD`  | Compose     | local placeholder  | Runtime role password                       |

Example:

```dotenv
POSTGRES_DB=vanguard_starter
POSTGRES_USER=app_migrator
POSTGRES_PASSWORD=local-only-migrator-password
POSTGRES_APP_PASSWORD=local-only-runtime-password

MIGRATION_DATABASE_URL=postgres://app_migrator:local-only-migrator-password@127.0.0.1:5432/vanguard_starter
DATABASE_URL=postgres://app_runtime:local-only-runtime-password@127.0.0.1:5432/vanguard_starter
```

`DATABASE_URL` must start with `postgres://` or `postgresql://`. A missing value
disables persistence. An invalid value throws a configuration error when the
database is first used.

### Local role setup

`docker/postgres/init/01-runtime-role.sql` creates `app_runtime` with:

- `LOGIN`, `NOSUPERUSER`, `NOCREATEDB`, `NOCREATEROLE`, `NOINHERIT`,
  `NOBYPASSRLS`
- `CONNECT` on the database
- `USAGE` on `public`
- `SELECT`, `INSERT`, `UPDATE`, `DELETE` on tables created by `app_migrator`
- `USAGE`, `SELECT` on sequences

Migrations run as `POSTGRES_USER` (`app_migrator`). The application never needs
DDL privileges.

### Build-time versus runtime

The app builds without a database. `/prompts` and `/api/health` read
configuration at request time. In a container platform, set `DATABASE_URL` on
the running service, not only during the image build.

### Migrations

```bash
pnpm db:generate   # reads schema, writes SQL; no database required
pnpm db:migrate    # applies migrations using MIGRATION_DATABASE_URL
```

Review generated SQL before applying it. Do not edit applied migrations in
shared environments; create a new migration instead.

## PWA

The manifest and service worker need no environment variables. The service
worker is registered only in production builds and is served with
`Cache-Control: no-cache, no-store, must-revalidate`.

## Secrets checklist

- Keep `AI_API_KEY`, `DATABASE_URL`, and `MIGRATION_DATABASE_URL` server-side.
- Do not add `NEXT_PUBLIC_` prefixes to secrets.
- Do not log environment objects or provider response bodies.
- Rotate any credential that has been committed or shared.
- Use a secret manager in production rather than a checked-in `.env` file.
