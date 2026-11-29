import type { Metadata } from 'next';
import Link from 'next/link';
import { connection } from 'next/server';
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Database,
  Gauge,
  KeyRound,
  Sparkles,
  TriangleAlert,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { SeriesChart } from '@/components/charts/series-chart';
import { Sparkline } from '@/components/charts/sparkline';
import { getAiConfigSummary } from '@/lib/ai/config';
import { DOCS } from '@/lib/constants';
import { isDatabaseConfigured } from '@/server/db';

export const metadata: Metadata = {
  title: 'Dashboard',
  description: 'A sample dashboard built with the starter primitives.',
};

// The environment card reads request-time configuration. This demo route is
// allowed to block instead of rendering a static shell with placeholder status.
export const instant = false;

const METRICS = [
  {
    label: 'Requests (7d)',
    value: '18,420',
    change: '+12.4%',
    trend: 'up' as const,
    icon: Activity,
    data: [120, 168, 152, 210, 198, 246, 284],
    color: 'var(--brand)',
  },
  {
    label: 'Average latency',
    value: '412 ms',
    change: '−8.1%',
    trend: 'up' as const,
    icon: Gauge,
    data: [520, 486, 498, 452, 440, 428, 412],
    color: 'var(--info)',
  },
  {
    label: 'Error rate',
    value: '0.42%',
    change: '−0.18 pts',
    trend: 'up' as const,
    icon: TriangleAlert,
    data: [0.9, 0.74, 0.8, 0.61, 0.55, 0.48, 0.42],
    color: 'var(--warning)',
  },
  {
    label: 'Tool calls',
    value: '1,284',
    change: '+6.2%',
    trend: 'up' as const,
    icon: KeyRound,
    data: [90, 112, 104, 148, 162, 171, 188],
    color: 'var(--ai)',
  },
];

const CHART_DATA = [
  { day: 'Mon', requests: 2100, toolCalls: 130 },
  { day: 'Tue', requests: 2480, toolCalls: 168 },
  { day: 'Wed', requests: 2310, toolCalls: 152 },
  { day: 'Thu', requests: 2860, toolCalls: 204 },
  { day: 'Fri', requests: 3020, toolCalls: 238 },
  { day: 'Sat', requests: 2740, toolCalls: 192 },
  { day: 'Sun', requests: 2910, toolCalls: 200 },
];

const ACTIVITY = [
  {
    event: 'Chat completion streamed',
    detail: 'openai-compatible · 812 tokens',
    status: 'Success',
    time: '2 minutes ago',
  },
  {
    event: 'Structured output validated',
    detail: 'Zod schema accepted on first attempt',
    status: 'Success',
    time: '18 minutes ago',
  },
  {
    event: 'Tool approval declined',
    detail: 'Side-effect tool was blocked by policy',
    status: 'Blocked',
    time: '41 minutes ago',
  },
  {
    event: 'Prompt saved',
    detail: 'PostgreSQL · prompts table',
    status: 'Success',
    time: '1 hour ago',
  },
  {
    event: 'Provider retry',
    detail: 'HTTP 429 · retried after 500 ms',
    status: 'Retried',
    time: '3 hours ago',
  },
];

export default async function DashboardPage() {
  await connection();

  const ai = getAiConfigSummary();
  const databaseConfigured = isDatabaseConfigured();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Sample dashboard"
        description="A working example of the starter's layout, chart, table, and status primitives. The numbers below are illustrative and are not connected to a product or provider."
        badge={<Badge variant="warning">Sample data</Badge>}
        actions={
          <Link
            href="/playground"
            className="rounded-btn bg-brand text-brand-foreground hover:bg-brand-hover inline-flex min-h-9 items-center gap-2 px-3.5 text-xs font-semibold"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Open playground
          </Link>
        }
      />

      <section
        aria-label="Sample metrics"
        className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
      >
        {METRICS.map((metric) => {
          const Icon = metric.icon;

          return (
            <Card key={metric.label} className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-text-secondary text-[13px] font-medium">
                    {metric.label}
                  </p>
                  <p className="text-text-primary mt-2 text-[28px] leading-none font-bold tracking-tight tabular-nums">
                    {metric.value}
                  </p>
                </div>
                <span className="border-border-subtle bg-elevated text-text-secondary flex h-9 w-9 items-center justify-center rounded-lg border">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <div className="mt-4 flex items-end justify-between gap-3">
                <span className="text-success text-xs font-semibold">
                  {metric.change}
                </span>
                <Sparkline data={metric.data} color={metric.color} />
              </div>
            </Card>
          );
        })}
      </section>

      <div className="grid gap-5 xl:grid-cols-12">
        <Card className="min-w-0 xl:col-span-8">
          <CardHeader>
            <div>
              <CardTitle>Request volume</CardTitle>
              <p className="text-text-secondary mt-0.5 text-xs">
                Illustrative seven-day series · requests and tool calls
              </p>
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span className="text-text-secondary inline-flex items-center gap-1.5">
                <span className="bg-brand h-2 w-2 rounded-full" />
                Requests
              </span>
              <span className="text-text-secondary inline-flex items-center gap-1.5">
                <span className="bg-ai h-2 w-2 rounded-full" />
                Tool calls
              </span>
            </div>
          </CardHeader>
          <CardContent>
            <SeriesChart
              data={CHART_DATA}
              xKey="day"
              variant="area"
              height={260}
              label="Illustrative requests and tool calls over seven days"
              series={[
                {
                  key: 'requests',
                  label: 'Requests',
                  color: 'var(--brand)',
                  fillOpacity: 0.14,
                },
                {
                  key: 'toolCalls',
                  label: 'Tool calls',
                  color: 'var(--ai)',
                  fillOpacity: 0.08,
                },
              ]}
            />
          </CardContent>
        </Card>

        <div className="min-w-0 space-y-5 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Environment</CardTitle>
              <Badge variant="info">Runtime</Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="border-border-subtle flex items-start justify-between gap-3 border-b pb-3">
                <div>
                  <p className="text-text-primary text-xs font-medium">
                    AI provider
                  </p>
                  <p className="text-text-secondary mt-0.5 text-[11px]">
                    {ai.configured
                      ? `${ai.provider} · ${ai.model}`
                      : ai.issue === 'invalid_configuration'
                        ? 'Invalid configuration'
                        : 'Not configured'}
                  </p>
                </div>
                <Badge variant={ai.configured ? 'success' : 'default'}>
                  {ai.configured ? 'Ready' : 'Optional'}
                </Badge>
              </div>

              <div className="border-border-subtle flex items-start justify-between gap-3 border-b pb-3">
                <div>
                  <p className="text-text-primary text-xs font-medium">
                    PostgreSQL
                  </p>
                  <p className="text-text-secondary mt-0.5 text-[11px]">
                    {databaseConfigured
                      ? 'DATABASE_URL is set'
                      : 'Not configured'}
                  </p>
                </div>
                <Badge variant={databaseConfigured ? 'success' : 'default'}>
                  {databaseConfigured ? 'Configured' : 'Optional'}
                </Badge>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-text-primary text-xs font-medium">
                    Node environment
                  </p>
                  <p className="text-text-secondary mt-0.5 font-mono text-[11px]">
                    {process.env.NODE_ENV ?? 'development'}
                  </p>
                </div>
                <Badge>Server</Badge>
              </div>

              <Link
                href="/playground"
                className="rounded-btn border-border-subtle bg-elevated hover:border-border-strong mt-1 flex min-h-9 items-center justify-between border px-3 text-xs font-medium"
              >
                Inspect AI configuration
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Next steps</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {[
                {
                  label: 'Connect an AI provider',
                  detail: 'Set AI_API_KEY and AI_MODEL',
                  href: DOCS.configuration,
                  external: true,
                },
                {
                  label: 'Enable persistence',
                  detail: 'Start Postgres and run migrations',
                  href: DOCS.deployment,
                  external: true,
                },
                {
                  label: 'Review the architecture',
                  detail: 'Understand the module boundaries',
                  href: DOCS.architecture,
                  external: true,
                },
                {
                  label: 'Browse the UI kit',
                  detail: 'See every primitive together',
                  href: '/ui-kit',
                  external: false,
                },
              ].map((step) =>
                step.external ? (
                  <a
                    key={step.label}
                    href={step.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-btn hover:bg-hover flex items-start justify-between gap-3 px-2 py-2 transition-colors"
                  >
                    <span>
                      <span className="text-text-primary block text-xs font-medium">
                        {step.label}
                      </span>
                      <span className="text-text-secondary block text-[11px]">
                        {step.detail}
                      </span>
                    </span>
                    <ArrowRight className="text-text-disabled mt-1 h-3.5 w-3.5 shrink-0" />
                  </a>
                ) : (
                  <Link
                    key={step.label}
                    href={step.href}
                    className="rounded-btn hover:bg-hover flex items-start justify-between gap-3 px-2 py-2 transition-colors"
                  >
                    <span>
                      <span className="text-text-primary block text-xs font-medium">
                        {step.label}
                      </span>
                      <span className="text-text-secondary block text-[11px]">
                        {step.detail}
                      </span>
                    </span>
                    <ArrowRight className="text-text-disabled mt-1 h-3.5 w-3.5 shrink-0" />
                  </Link>
                ),
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div>
            <CardTitle>Recent activity</CardTitle>
            <p className="text-text-secondary mt-0.5 text-xs">
              Illustrative events from the AI boundary and persistence layer
            </p>
          </div>
          <Badge>Sample</Badge>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Event</TableHead>
                <TableHead>Detail</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">When</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ACTIVITY.map((row) => (
                <TableRow key={`${row.event}-${row.time}`}>
                  <TableCell className="font-medium">{row.event}</TableCell>
                  <TableCell className="text-text-secondary text-xs">
                    {row.detail}
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        row.status === 'Success'
                          ? 'success'
                          : row.status === 'Blocked'
                            ? 'danger'
                            : 'warning'
                      }
                    >
                      {row.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-text-muted text-right text-xs whitespace-nowrap">
                    <span className="inline-flex items-center gap-1.5">
                      {row.status === 'Success' ? (
                        <CheckCircle2 className="text-success h-3.5 w-3.5" />
                      ) : row.status === 'Blocked' ? (
                        <TriangleAlert className="text-danger h-3.5 w-3.5" />
                      ) : (
                        <Clock3 className="text-warning h-3.5 w-3.5" />
                      )}
                      {row.time}
                    </span>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <p className="text-text-muted flex items-start gap-2 text-xs leading-relaxed">
        <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        This dashboard is intentionally static. It demonstrates composition and
        does not query a database or call an AI provider. Use it as a layout
        reference, then replace the sample data with your own.
      </p>
    </div>
  );
}
