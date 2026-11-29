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
    bullets: [
      'Server Components by default',
      'Typed routes and route groups',
      'Minimal client-side state',
      'Client components only where interaction requires them',
    ],
  },
  {
    icon: Sparkles,
    title: 'Provider-neutral AI',
    bullets: [
      'One fetch-based adapter boundary',
      'OpenAI-compatible endpoint configuration',
      'Structured outputs with Zod validation',
      'Streaming and tool-calling',
    ],
  },
  {
    icon: Database,
    title: 'Optional PostgreSQL',
    bullets: [
      'Drizzle ORM with explicit migrations',
      'Runs without DATABASE_URL by default',
      'Least-privilege runtime role',
      'Full example from schema to UI',
    ],
  },
  {
    icon: Bot,
    title: 'Agent foundations',
    bullets: [
      'Bounded tool loops with step limits',
      'Zod-validated inputs',
      'Explicit approval gates for side effects',
      'Abort signal and cancellation',
    ],
  },
  {
    icon: Blocks,
    title: 'Reusable design system',
    bullets: [
      'Accessible semantic primitives',
      'Light and dark theme tokens',
      'Forms, tables, dialogs, drawers, toasts',
      'UI kit route for reference',
    ],
  },
  {
    icon: ShieldCheck,
    title: 'Quality checks included',
    bullets: [
      'TypeScript strict mode',
      'ESLint and Prettier',
      'Drizzle Kit migration tooling',
      'CI: typecheck, lint, format, build',
    ],
  },
];

const AI_CAPABILITIES = [
  'Streaming responses over server-sent events',
  'Structured output with JSON mode and Zod validation',
  'Tool definitions generated from Zod schemas',
  'Bounded agent loops with approval boundaries',
  'Retries, timeouts, abort signals, and typed errors',
  'Token usage surfaced without leaking provider secrets',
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

const TERMINAL_COMMANDS = `git clone https://github.com/abdullahamarmusa/vanguard-starter.git
cd vanguard-starter
cp .env.example .env.local
pnpm install
pnpm dev
# → http://localhost:3000`;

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

const SCHEMA_SNIPPET = `export const prompts = pgTable('prompts', {
  id: uuid('id').defaultRandom().primaryKey(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true })
    .defaultNow()
    .notNull(),
});`;

const QUICK_COMMANDS = [
  { cmd: 'pnpm typecheck', desc: 'type safety' },
  { cmd: 'pnpm lint', desc: 'ESLint' },
  { cmd: 'pnpm format:check', desc: 'Prettier' },
  { cmd: 'pnpm build', desc: 'production build' },
];

const FIRST_RUN = `pnpm install
pnpm dev
# → http://localhost:3000`;

export default function LandingPage() {
  return (
    <div className="bg-app text-text-primary min-h-screen">
      <a
        href="#main-content"
        className="bg-surface text-text-primary focus:bg-elevated rounded-btn border-border-subtle fixed top-3 left-3 z-[100] -translate-y-24 border px-4 py-3 text-sm font-semibold shadow-lg transition-transform focus:translate-y-0"
      >
        Skip to content
      </a>

      {/* ── Header ───────────────────────────────────────────────────── */}
      <header className="border-border-subtle bg-app/90 sticky top-0 z-40 border-b backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-5">
          <Link
            href="/"
            className="flex items-center gap-2.5"
            aria-label="Vanguard Starter home"
          >
            <BrandMark className="h-7 w-7" />
            <span className="text-[14px] font-bold tracking-tight">
              Vanguard Starter
            </span>
          </Link>

          <nav
            aria-label="Landing navigation"
            className="text-text-secondary hidden items-center gap-6 text-sm md:flex"
          >
            <a
              href="#features"
              className="hover:text-text-primary transition-colors"
            >
              Features
            </a>
            <a href="#ai" className="hover:text-text-primary transition-colors">
              AI layer
            </a>
            <a
              href="#start"
              className="hover:text-text-primary transition-colors"
            >
              Quick start
            </a>
            <Link
              href="/dashboard"
              className="hover:text-text-primary transition-colors"
            >
              Dashboard
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <PwaControls />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="rounded-btn border-border-subtle bg-surface text-text-secondary hover:bg-hover hover:text-text-primary hidden h-9 w-9 items-center justify-center border transition-colors sm:inline-flex"
              aria-label="GitHub repository"
            >
              <Github className="h-4 w-4" />
            </a>
            <ThemeToggle />
            <Link
              href="/dashboard"
              className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover hidden min-h-9 items-center gap-1.5 px-3.5 text-xs font-semibold transition-colors sm:inline-flex"
            >
              Open app
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {/* ── Hero ─────────────────────────────────────────────────────── */}
        <section className="hero-glow border-border-subtle relative overflow-hidden border-b">
          <div className="surface-grid pointer-events-none absolute inset-0 opacity-30" />
          <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-14 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            {/* Left */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="brand">
                  <CircleDot className="h-2.5 w-2.5" />
                  Next.js 16 · React 19
                </Badge>
                <Badge>TypeScript · Tailwind 4</Badge>
              </div>

              <h1 className="font-display mt-6 text-[2.6rem] leading-[1.07] font-bold tracking-tight text-balance sm:text-5xl lg:text-[3.2rem]">
                Ship the product.
                <span className="text-brand block">Skip the boilerplate.</span>
              </h1>

              <p className="text-text-secondary mt-5 max-w-lg text-base leading-relaxed">
                A free, open-source foundation for building modern SaaS, AI
                applications, and agentic products — with a provider-neutral AI
                boundary, optional PostgreSQL persistence, and an accessible
                design system.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Link
                  href="/playground"
                  className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold shadow-sm transition-colors"
                >
                  Try the AI playground
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="rounded-btn border-border-subtle bg-surface hover:border-border-strong hover:bg-elevated inline-flex min-h-11 items-center gap-2 border px-5 text-sm font-medium transition-colors"
                >
                  Explore the dashboard
                </Link>
              </div>

              <p className="text-text-muted mt-5 flex items-center gap-2 text-xs">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                No auth, billing, or vendor lock-in. Runs without a database or
                AI key.
              </p>
            </div>

            {/* Right — terminal card */}
            <div className="relative min-w-0">
              <div className="rounded-panel border-border-subtle bg-surface shadow-elevated border">
                <div className="border-border-subtle flex items-center gap-2 border-b px-4 py-3">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
                  </div>
                  <span className="text-text-muted ml-auto font-mono text-[10px] tracking-[0.14em] uppercase">
                    terminal
                  </span>
                </div>
                <div className="p-4">
                  <CodeBlock code={TERMINAL_COMMANDS} />
                </div>
                <div className="border-border-subtle grid grid-cols-3 gap-px border-t">
                  {[
                    { value: '0', label: 'auth tables' },
                    { value: '1', label: 'AI adapter' },
                    { value: '100%', label: 'optional DB' },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="bg-elevated/60 px-4 py-3 text-center"
                    >
                      <p className="text-text-primary font-mono text-sm font-semibold">
                        {stat.value}
                      </p>
                      <p className="text-text-muted mt-0.5 text-[10px]">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-brand-border bg-brand-soft text-brand absolute -right-2 -bottom-4 hidden items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium shadow-sm sm:flex">
                <Wand2 className="h-3.5 w-3.5" />
                AI boundary included
              </div>
            </div>
          </div>
        </section>

        {/* ── Features ─────────────────────────────────────────────────── */}
        <section
          id="features"
          className="mx-auto max-w-6xl px-5 py-16 sm:py-20"
        >
          <header className="max-w-xl">
            <p className="text-brand font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
              What is inside
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[1.75rem]">
              Built in, not bolted on
            </h2>
            <p className="text-text-secondary mt-3 text-sm leading-relaxed">
              Each layer is small enough to understand and replace. The starter
              avoids hidden frameworks, generated abstractions, and product
              assumptions you would need to unwind.
            </p>
          </header>

          <div className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <article
                  key={feature.title}
                  className="rounded-card border-border-subtle bg-surface shadow-card hover:border-border-strong border p-5 transition-colors"
                >
                  <div className="border-brand-border bg-brand-soft text-brand flex h-8 w-8 items-center justify-center rounded-lg border">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 text-sm font-semibold">
                    {feature.title}
                  </h3>
                  <ul className="mt-2.5 space-y-1.5">
                    {feature.bullets.map((bullet) => (
                      <li
                        key={bullet}
                        className="text-text-secondary flex items-start gap-2 text-[13px]"
                      >
                        <span className="text-brand mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
                        {bullet}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </section>

        {/* ── AI boundary ──────────────────────────────────────────────── */}
        <section
          id="ai"
          className="border-border-subtle bg-surface/50 border-y"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 py-16 sm:py-20 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
            {/* Left */}
            <div className="min-w-0">
              <p className="text-brand font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                AI boundary
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[1.75rem]">
                One interface.
                <br />
                Any compatible provider.
              </h2>
              <p className="text-text-secondary mt-3 text-sm leading-relaxed">
                The adapter separates the application from provider-specific
                wire formats. Point{' '}
                <code className="font-mono text-xs">AI_BASE_URL</code> at a
                compatible endpoint and keep your application code unchanged.
              </p>

              <ul className="mt-6 space-y-2">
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

              <p className="text-text-muted border-border-subtle mt-6 border-t pt-5 text-xs leading-relaxed">
                Structured output uses JSON mode and server-side Zod validation
                — no assumption of native JSON schema enforcement across
                providers.
              </p>
            </div>

            {/* Right — code previews */}
            <div className="min-w-0 space-y-3">
              <CodeBlock code={AI_SNIPPET} label="streaming.ts" />
              <CodeBlock code={STRUCTURED_SNIPPET} label="structured.ts" />
            </div>
          </div>
        </section>

        {/* ── Persistence ──────────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2 lg:items-start">
            {/* Left — status card */}
            <div className="rounded-panel border-border-subtle bg-surface shadow-card border p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="border-brand-border bg-brand-soft text-brand flex h-8 w-8 items-center justify-center rounded-lg border">
                    <Database className="h-4 w-4" />
                  </div>
                  <h3 className="text-sm font-semibold">Persistence status</h3>
                </div>
                <Badge variant="success">Optional</Badge>
              </div>

              <div className="mt-5 space-y-0">
                {[
                  ['Application boot', 'Works without DATABASE_URL'],
                  ['Production build', 'No database connection required'],
                  ['Saved prompts', 'Activates when DATABASE_URL is set'],
                  ['Migrations', 'Drizzle Kit, explicit and versioned'],
                ].map(([label, value], i, arr) => (
                  <div
                    key={label}
                    className={`flex items-start justify-between gap-4 py-3 text-sm ${i < arr.length - 1 ? 'border-border-subtle border-b' : ''}`}
                  >
                    <span className="text-text-secondary">{label}</span>
                    <span className="text-text-primary text-right text-xs font-medium">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — copy */}
            <div className="min-w-0">
              <p className="text-brand font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                PostgreSQL, when you need it
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[1.75rem]">
                A real persistence path,
                <br />
                not a mock.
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
                code={SCHEMA_SNIPPET}
              />
            </div>
          </div>
        </section>

        {/* ── Quick start ──────────────────────────────────────────────── */}
        <section
          id="start"
          className="border-border-subtle bg-surface/50 border-y"
        >
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-5 py-16 sm:py-20 lg:grid-cols-[1fr_1fr] lg:items-start">
            {/* Left */}
            <div className="min-w-0">
              <p className="text-brand font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                Quick start
              </p>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[1.75rem]">
                From clone to running app
              </h2>
              <p className="text-text-secondary mt-3 max-w-md text-sm leading-relaxed">
                Node.js 24 and pnpm are required. Optional services are
                configured through environment variables and never block the
                default experience unless required by the selected feature.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={`${REPO_URL}/blob/main/docs/getting-started.md`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-10 items-center gap-2 px-4 text-sm font-semibold transition-colors"
                >
                  Getting started guide
                  <ArrowRight className="h-4 w-4" />
                </a>
                <a
                  href={`${REPO_URL}#readme`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-btn border-border-subtle bg-surface hover:border-border-strong hover:bg-elevated inline-flex min-h-10 items-center gap-2 border px-4 text-sm font-medium transition-colors"
                >
                  <Github className="h-4 w-4" />
                  Read the README
                </a>
              </div>
            </div>

            {/* Right — terminal panel */}
            <div className="rounded-panel border-border-subtle bg-surface shadow-card min-w-0 border">
              <div className="border-border-subtle flex items-center gap-2 border-b px-4 py-3">
                <Terminal className="text-text-muted h-3.5 w-3.5" />
                <span className="text-text-muted font-mono text-[10px] tracking-[0.14em] uppercase">
                  commands
                </span>
              </div>
              <div className="p-4">
                <CodeBlock code={FIRST_RUN} />
              </div>
              <div className="border-border-subtle space-y-0 border-t px-4">
                {QUICK_COMMANDS.map((item, i, arr) => (
                  <div
                    key={item.cmd}
                    className={`flex items-center justify-between gap-4 py-2.5 text-xs ${i < arr.length - 1 ? 'border-border-subtle border-b' : ''}`}
                  >
                    <code className="text-text-primary font-mono">
                      {item.cmd}
                    </code>
                    <span className="text-text-muted">{item.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ── Honest scope ─────────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-5 py-16 sm:py-20">
          <header className="max-w-xl">
            <p className="text-brand font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
              Honest scope
            </p>
            <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-[1.75rem]">
              What you get, and what you own
            </h2>
            <p className="text-text-secondary mt-3 text-sm leading-relaxed">
              A starter should be explicit about its boundaries. These lists are
              the contract for this repository.
            </p>
          </header>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-card border-border-subtle bg-surface border p-5">
              <h3 className="flex items-center gap-2.5 text-sm font-semibold">
                <span className="bg-success/12 text-success border-success/25 flex h-5 w-5 items-center justify-center rounded-full border">
                  <Check className="h-3 w-3" />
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
              <h3 className="flex items-center gap-2.5 text-sm font-semibold">
                <span className="bg-danger/12 text-danger border-danger/25 flex h-5 w-5 items-center justify-center rounded-full border">
                  <X className="h-3 w-3" />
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

        {/* ── Final CTA ────────────────────────────────────────────────── */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="border-brand-border bg-brand-soft rounded-panel relative overflow-hidden border px-8 py-12 text-center sm:px-12">
            <div className="surface-grid pointer-events-none absolute inset-0 opacity-20" />
            <div className="relative">
              <p className="text-brand font-mono text-[11px] font-semibold tracking-[0.18em] uppercase">
                Ready
              </p>
              <h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">
                Start with a foundation
                <br />
                you can defend
              </h2>
              <p className="text-text-secondary mx-auto mt-3 max-w-lg text-sm leading-relaxed">
                Read the architecture notes, run the typecheck, lint, and build
                checks, then make it yours. No generated product decisions to
                remove.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Link
                  href="/playground"
                  className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-11 items-center gap-2 px-5 text-sm font-semibold shadow-sm transition-colors"
                >
                  Open playground
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href={`${REPO_URL}/tree/main/docs`}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-btn border-border-strong bg-surface hover:bg-elevated inline-flex min-h-11 items-center gap-2 border px-5 text-sm font-medium transition-colors"
                >
                  Browse documentation
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ───────────────────────────────────────────────────── */}
      <footer className="border-border-subtle border-t">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <BrandMark className="h-7 w-7" />
            <div>
              <p className="text-[13px] font-semibold">Vanguard Starter</p>
              <p className="text-text-muted text-xs">
                MIT licensed · Built with Next.js 16
              </p>
            </div>
          </div>
          <nav
            aria-label="Footer navigation"
            className="text-text-secondary flex flex-wrap gap-x-5 gap-y-2 text-xs"
          >
            <Link
              href="/dashboard"
              className="hover:text-text-primary transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/playground"
              className="hover:text-text-primary transition-colors"
            >
              Playground
            </Link>
            <Link
              href="/prompts"
              className="hover:text-text-primary transition-colors"
            >
              Prompts
            </Link>
            <Link
              href="/ui-kit"
              className="hover:text-text-primary transition-colors"
            >
              UI kit
            </Link>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-text-primary transition-colors"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
