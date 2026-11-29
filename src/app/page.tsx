import type { Metadata } from 'next';
import Link from 'next/link';
import {
  ArrowRight,
  Blocks,
  Bot,
  Check,
  CircleDot,
  Database,
  Github,
  Layers,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wand2,
  X,
} from 'lucide-react';
import { BrandMark } from '@/components/ui/brand-mark';
import { Badge } from '@/components/ui/badge';
import { CodeBlock } from '@/components/shared/code-block';
import { PwaControls } from '@/components/pwa-controls';
import { ThemeToggle } from '@/components/theme-toggle';

const REPO_URL = 'https://github.com/abdullahamarmusa/vanguard-starter';

export const metadata: Metadata = {
  title: {
    absolute:
      'Vanguard Starter — Free, open-source SaaS, AI, and agentic foundation',
  },
  description:
    'A free, open-source foundation for building modern SaaS, AI applications, and agentic products.',
};

const FEATURES = [
  {
    icon: Layers,
    title: 'App Router foundation',
    description:
      'Server Components by default, typed routes, route groups, streaming UI, and a small set of client components where interaction actually needs it.',
  },
  {
    icon: Sparkles,
    title: 'Provider-neutral AI',
    description:
      'One fetch-based adapter for OpenAI-compatible Chat Completions APIs. Streaming, JSON mode, tool calls, retries, timeouts, and usage metadata.',
  },
  {
    icon: Database,
    title: 'Optional PostgreSQL',
    description:
      'Drizzle ORM with a real end-to-end example. The app builds and runs without DATABASE_URL; persistence activates when you provide one.',
  },
  {
    icon: Bot,
    title: 'Agent foundations',
    description:
      'A bounded tool loop with Zod-validated inputs, explicit approval gates for side effects, step limits, and clear capability boundaries.',
  },
  {
    icon: Blocks,
    title: 'Reusable design system',
    description:
      'Accessible primitives, light and dark tokens, charts, tables, dialogs, drawers, toasts, and a UI kit route to see them together.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality checks included',
    description:
      'TypeScript strict mode, ESLint, Prettier, Drizzle Kit migrations, and a CI workflow that verifies typecheck, lint, formatting, and build.',
  },
];

const AI_CAPABILITIES = [
  'Streaming responses over server-sent events',
  'Structured output with JSON mode plus Zod validation',
  'Tool definitions generated from Zod schemas',
  'Bounded agent loop with approval boundaries',
  'Retries, timeouts, abort signals, and typed errors',
  'Token usage surfaced without leaking provider bodies',
];

const INCLUDED = [
  'Generic landing, dashboard, playground, prompts, and UI kit routes',
  'AI provider boundary with no vendor SDK lock-in',
  'PostgreSQL + Drizzle example with migrations',
  'Optional agent tool registry and approval flow',
  'Light and dark themes with accessible primitives',
  'PWA manifest, service worker, and offline fallback',
];

const NOT_INCLUDED = [
  'Authentication, accounts, or tenant management',
  'Billing, subscriptions, or payment processing',
  'Marketing email or transactional email providers',
  'Product-specific business logic or seeded fake metrics',
  'A durable job queue or production agent runtime',
  'Compliance, legal, or privacy copy for your product',
];

const QUICK_START = `pnpm install
pnpm dev
# open http://localhost:3000`;

const AI_SNIPPET = `import {
  createOpenAICompatibleProvider,
  getAiConfig,
} from '@/lib/ai';

const provider = createOpenAICompatibleProvider(getAiConfig());

for await (const event of provider.stream({ messages })) {
  if (event.type === 'text-delta') {
    send(event.text);
  }
}`;

const STRUCTURED_SNIPPET = `const { data } = await generateStructured(
  provider,
  { messages },
  z.object({
    summary: z.string(),
    tags: z.array(z.string()).max(5),
  }),
);`;

export default function LandingPage() {
  return (
    <div className="bg-app text-text-primary min-h-screen">
      <a
        href="#main-content"
        className="bg-surface text-text-primary focus:bg-elevated rounded-btn border-border-subtle fixed top-3 left-3 z-[100] -translate-y-24 border px-4 py-3 text-sm font-semibold shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      <header className="border-border-subtle bg-app/80 sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Vanguard Starter home"
          >
            <BrandMark className="h-8 w-8" />
            <span className="text-sm font-bold tracking-tight sm:text-[15px]">
              Vanguard Starter
            </span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="text-text-secondary hidden items-center gap-6 text-sm md:flex"
          >
            <a href="#features" className="hover:text-text-primary">
              Features
            </a>
            <a href="#ai" className="hover:text-text-primary">
              AI layer
            </a>
            <a href="#start" className="hover:text-text-primary">
              Quick start
            </a>
            <Link href="/dashboard" className="hover:text-text-primary">
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <PwaControls />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-btn border-border-subtle bg-surface text-text-secondary hover:bg-hover hover:text-text-primary hidden h-9 w-9 items-center justify-center border sm:inline-flex"
              aria-label="Open the GitHub repository"
            >
              <Github className="h-4 w-4" />
            </a>
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover hidden min-h-9 items-center gap-1.5 px-3.5 text-xs font-semibold sm:inline-flex"
            >
              Open app
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* Hero */}
        <section className="hero-glow border-border-subtle relative overflow-hidden border-b">
          <div className="surface-grid pointer-events-none absolute inset-0 opacity-40" />
          <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 py-16 sm:py-24 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand">
                  <CircleDot className="h-3 w-3" />
                  Next.js 16 · React 19
                </Badge>
                <Badge>TypeScript · Tailwind 4</Badge>
              </div>

              <h1 className="font-display mt-6 text-4xl leading-[1.08] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.4rem]">
                Ship the product.
                <span className="text-brand block">Skip the boilerplate.</span>
              </h1>

              <p className="text-text-secondary mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
                A free, open-source foundation for building modern SaaS, AI
                applications, and agentic products — with a provider-neutral AI
                boundary, optional PostgreSQL persistence, and an accessible
                design system.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/playground"
                  className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold shadow-sm"
                >
                  Try the AI playground
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-btn border-border-subtle bg-surface hover:border-border-strong inline-flex min-h-11 items-center gap-2 border px-5 text-sm font-medium"
                >
                  Explore the dashboard
                </Link>
              </div>

              <p className="text-text-muted mt-5 flex items-center gap-2 text-xs">
                <ShieldCheck className="h-3.5 w-3.5" />
                No auth, billing, or vendor lock-in included. Runs without a
                database or AI key.
              </p>
            </div>

            <div className="relative min-w-0">
              <div className="rounded-panel border-border-subtle bg-surface shadow-elevated border p-4 sm:p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
                  </div>
                  <span className="text-text-muted font-mono text-[10px] tracking-wider uppercase">
                    terminal
                  </span>
                </div>
                <CodeBlock code={QUICK_START} label="get started" />
                <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                  {[
                    ['0', 'auth tables'],
                    ['1', 'AI adapter'],
                    ['100%', 'optional DB'],
                  ].map(([value, label]) => (
                    <div
                      key={label}
                      className="rounded-btn border-border-subtle bg-app/60 border px-2 py-2.5"
                    >
                      <p className="text-text-primary font-mono text-sm font-semibold">
                        {value}
                      </p>
                      <p className="text-text-muted mt-0.5 text-[10px]">
                        {label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
              <div className="rounded-card border-brand-border bg-brand-soft text-brand absolute -right-3 -bottom-5 hidden items-center gap-2 border px-3 py-2 text-xs font-medium shadow-sm sm:flex">
                <Wand2 className="h-3.5 w-3.5" />
                AI boundary included
              </div>
            </div>
          </div>
        </section>

        {/* Features */}
        <section
          id="features"
          className="mx-auto max-w-6xl px-5 py-16 sm:py-20"
        >
          <div className="max-w-2xl">
            <p className="text-brand font-mono text-xs font-semibold tracking-[0.18em] uppercase">
              What is inside
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              Built in, not bolted on
            </h2>
            <p className="text-text-secondary mt-3 text-sm leading-relaxed">
              Each layer is small enough to understand and replace. The starter
              avoids hidden frameworks, generated abstractions, and product
              assumptions you would need to unwind.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-card border-border-subtle bg-surface shadow-card hover:border-border-strong border p-5 transition-colors"
                >
                  <span className="border-brand-border bg-brand-soft text-brand flex h-9 w-9 items-center justify-center rounded-lg border">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-text-secondary mt-1.5 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* AI layer */}
        <section
          id="ai"
          className="border-border-subtle bg-surface/50 border-y"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
            <div className="min-w-0">
              <p className="text-brand font-mono text-xs font-semibold tracking-[0.18em] uppercase">
                AI boundary
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                One interface. Any compatible provider.
              </h2>
              <p className="text-text-secondary mt-3 text-sm leading-relaxed">
                The adapter speaks the OpenAI Chat Completions wire format over
                plain <code className="font-mono text-xs">fetch</code>. Point{' '}
                <code className="font-mono text-xs">AI_BASE_URL</code> at a
                compatible endpoint and keep your application code unchanged.
              </p>

              <ul className="mt-6 space-y-2.5">
                {AI_CAPABILITIES.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className="text-brand mt-0.5 h-4 w-4 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-text-secondary">{item}</span>
                  </li>
                ))}
              </ul>

              <p className="text-text-muted border-border-subtle mt-6 border-t pt-4 text-xs leading-relaxed">
                Strict JSON-schema response formats are not assumed. Structured
                output uses JSON mode plus server-side Zod validation so
                behavior stays predictable across providers.
              </p>
            </div>

            <div className="min-w-0 space-y-3">
              <CodeBlock code={AI_SNIPPET} label="streaming.ts" />
              <CodeBlock code={STRUCTURED_SNIPPET} label="structured.ts" />
            </div>
          </div>
        </section>

        {/* Persistence */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-center">
            <div className="rounded-panel border-border-subtle bg-surface shadow-card min-w-0 border p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Database className="text-brand h-4 w-4" />
                  <h3 className="text-sm font-semibold">Persistence status</h3>
                </div>
                <Badge variant="success">Optional</Badge>
              </div>
              <div className="mt-5 space-y-3">
                {[
                  ['App boot', 'Works without DATABASE_URL'],
                  ['Build', 'No database connection required'],
                  ['Saved prompts', 'Activates when configured'],
                  ['Migrations', 'Drizzle Kit, explicit and versioned'],
                ].map(([label, value]) => (
                  <div
                    key={label}
                    className="border-border-subtle flex items-center justify-between gap-4 border-b pb-3 text-sm last:border-b-0 last:pb-0"
                  >
                    <span className="text-text-secondary">{label}</span>
                    <span className="text-text-primary text-right text-xs font-medium">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="min-w-0">
              <p className="text-brand font-mono text-xs font-semibold tracking-[0.18em] uppercase">
                PostgreSQL, when you need it
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                A real persistence path, not a mock
              </h2>
              <p className="text-text-secondary mt-3 text-sm leading-relaxed">
                The saved-prompts route demonstrates the full path: Drizzle
                schema, generated migration, repository, server actions, and UI.
                Delete it when you add your own domain, or keep it as a working
                reference.
              </p>
              <CodeBlock
                className="mt-5"
                label="schema.ts"
                code={`export const prompts = pgTable('prompts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});`}
              />
            </div>
          </div>
        </section>

        {/* Quick start */}
        <section
          id="start"
          className="border-border-subtle bg-surface/50 border-y"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-16 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:items-center">
            <div className="min-w-0">
              <p className="text-brand font-mono text-xs font-semibold tracking-[0.18em] uppercase">
                Quick start
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                From clone to running app
              </h2>
              <p className="text-text-secondary mt-3 max-w-lg text-sm leading-relaxed">
                Node.js 24+ and pnpm 11+ are required. Optional services are
                configured through environment variables and never block the
                default experience.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`${REPO_URL}/blob/main/docs/getting-started.md`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-10 items-center gap-2 px-4 text-sm font-semibold"
                >
                  Getting started guide
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={`${REPO_URL}#readme`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-btn border-border-subtle bg-surface hover:border-border-strong inline-flex min-h-10 items-center gap-2 border px-4 text-sm font-medium"
                >
                  <Github className="h-4 w-4" />
                  Read the README
                </a>
              </div>
            </div>

            <div className="rounded-panel border-border-subtle bg-surface shadow-card min-w-0 border p-5">
              <div className="text-text-muted mb-3 flex items-center gap-2 font-mono text-[10px] tracking-wider uppercase">
                <Terminal className="h-3.5 w-3.5" />
                first run
              </div>
              <CodeBlock code={QUICK_START} />
              <div className="border-border-subtle mt-4 grid gap-2 border-t pt-4 text-xs">
                {[
                  'pnpm typecheck',
                  'pnpm lint',
                  'pnpm format:check',
                  'pnpm build',
                ].map((command) => (
                    <div
                      key={command}
                      className="flex items-center justify-between gap-3"
                    >
                      <code className="text-text-primary font-mono">
                        {command}
                      </code>
                      <span className="text-text-muted">verification</span>
                    </div>
                  ),
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Scope */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="max-w-2xl">
            <p className="text-brand font-mono text-xs font-semibold tracking-[0.18em] uppercase">
              Honest scope
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
              What you get, and what you own
            </h2>
            <p className="text-text-secondary mt-3 text-sm leading-relaxed">
              A starter should be explicit about its boundaries. These lists are
              the contract for this repository.
            </p>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-card border-border-subtle bg-surface border p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <span className="bg-success/15 text-success flex h-6 w-6 items-center justify-center rounded-full">
                  <Check className="h-3.5 w-3.5" />
                </span>
                Included
              </h3>
              <ul className="mt-4 space-y-2.5">
                {INCLUDED.map((item) => (
                  <li
                    key={item}
                    className="text-text-secondary flex items-start gap-2.5 text-sm"
                  >
                    <Check className="text-success mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-card border-border-subtle bg-surface border p-5">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <span className="bg-danger/15 text-danger flex h-6 w-6 items-center justify-center rounded-full">
                  <X className="h-3.5 w-3.5" />
                </span>
                Deliberately not included
              </h3>
              <ul className="mt-4 space-y-2.5">
                {NOT_INCLUDED.map((item) => (
                  <li
                    key={item}
                    className="text-text-secondary flex items-start gap-2.5 text-sm"
                  >
                    <X className="text-danger mt-0.5 h-3.5 w-3.5 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="rounded-panel border-brand-border bg-brand-soft relative overflow-hidden border px-6 py-10 text-center sm:px-10">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Start with a foundation you can defend
            </h2>
            <p className="text-text-secondary mx-auto mt-3 max-w-xl text-sm leading-relaxed">
              Read the architecture notes, run the typecheck, lint, and build
              checks, then make it yours. No generated product decisions to
              remove.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/playground"
                className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold"
              >
                Open playground
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href={`${REPO_URL}/tree/main/docs`}
                target="_blank"
                rel="noreferrer"
                className="rounded-btn border-border-strong bg-surface hover:bg-elevated inline-flex min-h-11 items-center gap-2 border px-5 text-sm font-medium"
              >
                Browse documentation
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-border-subtle border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-9 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <div>
              <p className="text-sm font-semibold">Vanguard Starter</p>
              <p className="text-text-muted text-xs">
                MIT licensed · Built with Next.js
              </p>
            </div>
          </div>
          <nav
            aria-label="Footer navigation"
            className="text-text-secondary flex flex-wrap gap-x-5 gap-y-2 text-xs"
          >
            <Link href="/dashboard" className="hover:text-text-primary">
              Dashboard
            </Link>
            <Link href="/playground" className="hover:text-text-primary">
              Playground
            </Link>
            <Link href="/prompts" className="hover:text-text-primary">
              Prompts
            </Link>
            <Link href="/ui-kit" className="hover:text-text-primary">
              UI kit
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-text-primary"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
