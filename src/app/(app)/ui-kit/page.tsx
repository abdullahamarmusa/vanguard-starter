import type { Metadata } from 'next';
import {
  ArrowRight,
  BookMarked,
  CheckCircle2,
  Inbox,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input, Textarea } from '@/components/ui/input';
import { ProgressRing } from '@/components/ui/progress-ring';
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
import { OverlayDemos } from '@/features/ui-kit/overlay-demos';

export const metadata: Metadata = {
  title: 'UI kit',
  description:
    'A reference page for the starter design tokens and accessible primitives.',
};

const TOKENS = [
  { name: 'brand', className: 'bg-brand' },
  { name: 'info', className: 'bg-info' },
  { name: 'ai', className: 'bg-ai' },
  { name: 'success', className: 'bg-success' },
  { name: 'warning', className: 'bg-warning' },
  { name: 'danger', className: 'bg-danger' },
  { name: 'surface', className: 'bg-surface border border-border-subtle' },
  { name: 'elevated', className: 'bg-elevated border border-border-subtle' },
];

const CHART_DATA = [
  { month: 'Jan', value: 12, secondary: 4 },
  { month: 'Feb', value: 18, secondary: 6 },
  { month: 'Mar', value: 15, secondary: 5 },
  { month: 'Apr', value: 26, secondary: 9 },
  { month: 'May', value: 31, secondary: 11 },
  { month: 'Jun', value: 38, secondary: 14 },
];

export default function UiKitPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="UI kit"
        description="Tokens and primitives used across the starter. Everything is local, theme-aware, and built with semantic HTML. Copy what you need and delete the rest."
        badge={<Badge variant="brand">Design system</Badge>}
      />

      <section aria-labelledby="tokens-heading" className="space-y-3">
        <h2 id="tokens-heading" className="text-sm font-semibold">
          Color tokens
        </h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-8">
          {TOKENS.map((token) => (
            <div
              key={token.name}
              className="rounded-card border-border-subtle bg-surface overflow-hidden border"
            >
              <div className={`h-12 ${token.className}`} />
              <p className="text-text-secondary px-2.5 py-2 font-mono text-[10px]">
                {token.name}
              </p>
            </div>
          ))}
        </div>
        <p className="text-text-muted text-xs">
          Tokens are defined once in{' '}
          <code className="font-mono">globals.css</code> and exposed to Tailwind
          through <code className="font-mono">@theme</code>. Dark mode overrides
          the same variables under the <code className="font-mono">.dark</code>{' '}
          class.
        </p>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Buttons</CardTitle>
            <Badge>5 variants</Badge>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex flex-wrap gap-2.5">
              <Button>Primary</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost</Button>
              <Button variant="danger">
                <Trash2 className="h-3.5 w-3.5" />
                Danger
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button size="xs">Extra small</Button>
              <Button size="sm">Small</Button>
              <Button size="md">Medium</Button>
              <Button size="lg">Large</Button>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button loading>Loading</Button>
              <Button disabled>Disabled</Button>
              <Button variant="secondary">
                <Plus className="h-4 w-4" />
                With icon
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Badges</CardTitle>
            <Badge>7 variants</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <Badge>Default</Badge>
              <Badge variant="brand">Brand</Badge>
              <Badge variant="success">Success</Badge>
              <Badge variant="warning">Warning</Badge>
              <Badge variant="danger">Danger</Badge>
              <Badge variant="info">Info</Badge>
              <Badge variant="ai">AI</Badge>
            </div>
            <p className="text-text-secondary text-xs leading-relaxed">
              Badges are presentational. Use real status text rather than color
              alone, and keep labels short.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Form controls</CardTitle>
          <Badge>Accessible labels</Badge>
        </CardHeader>
        <CardContent className="grid gap-5 sm:grid-cols-2">
          <div>
            <label
              htmlFor="kit-input"
              className="text-text-primary mb-1.5 block text-xs font-medium"
            >
              Default input
            </label>
            <Input id="kit-input" placeholder="Search prompts..." />
            <p className="text-text-muted mt-1.5 text-[11px]">
              Focus ring uses the brand token and a 2px offset.
            </p>
          </div>
          <div>
            <label
              htmlFor="kit-input-error"
              className="text-text-primary mb-1.5 block text-xs font-medium"
            >
              Error input
            </label>
            <Input
              id="kit-input-error"
              defaultValue="not-an-email"
              error="Enter a valid email address."
            />
            <p className="text-danger mt-1.5 text-[11px]">
              Enter a valid email address.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label
              htmlFor="kit-textarea"
              className="text-text-primary mb-1.5 block text-xs font-medium"
            >
              Textarea
            </label>
            <Textarea
              id="kit-textarea"
              rows={3}
              placeholder="A longer instruction or note..."
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Charts</CardTitle>
            <Badge variant="info">SVG</Badge>
          </CardHeader>
          <CardContent>
            <SeriesChart
              data={CHART_DATA}
              xKey="month"
              variant="area"
              height={210}
              label="Example area chart"
              series={[
                {
                  key: 'value',
                  label: 'Primary',
                  color: 'var(--brand)',
                  fillOpacity: 0.14,
                },
                {
                  key: 'secondary',
                  label: 'Secondary',
                  color: 'var(--info)',
                  fillOpacity: 0.1,
                },
              ]}
            />
            <div className="border-border-subtle mt-4 flex items-center justify-between border-t pt-4">
              <span className="text-text-secondary text-xs">
                Sparkline in a metric card
              </span>
              <Sparkline
                data={[4, 7, 6, 10, 12, 11, 15]}
                color="var(--brand)"
                width={120}
                height={36}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Progress and empty states</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-5">
            <div className="flex flex-wrap items-center justify-center gap-6">
              <ProgressRing value={72} label="72%" sublabel="complete" />
              <ProgressRing
                value={94}
                accent="success"
                size={96}
                label="94%"
                sublabel="healthy"
              />
            </div>
            <EmptyState
              className="w-full py-8"
              icon={<Inbox className="h-5 w-5" />}
              title="Nothing here yet"
              description="Empty states should explain what will appear and offer a clear next action."
              action={
                <Button size="sm">
                  <Plus className="h-3.5 w-3.5" />
                  Create item
                </Button>
              }
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Table</CardTitle>
          <Badge>Composable</Badge>
        </CardHeader>
        <CardContent className="px-0 pb-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Owner</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {[
                ['Support triage', 'Active', 'Platform'],
                ['Release notes', 'Draft', 'Docs'],
                ['Incident summary', 'Active', 'On-call'],
              ].map(([name, status, owner]) => (
                <TableRow key={name}>
                  <TableCell className="font-medium">{name}</TableCell>
                  <TableCell>
                    <Badge
                      variant={status === 'Active' ? 'success' : 'default'}
                    >
                      {status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-text-secondary">{owner}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="xs">
                      Open
                      <ArrowRight className="h-3 w-3" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Overlays and toasts</CardTitle>
            <Badge>Interactive</Badge>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-text-secondary text-xs leading-relaxed">
              Modal, drawer, and toast primitives are client components. The
              toast provider lives in the app shell, so any route can call{' '}
              <code className="font-mono">useToast()</code>.
            </p>
            <OverlayDemos />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cards and content</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-card border-border-subtle bg-app/60 border p-4">
              <div className="flex items-center gap-2.5">
                <span className="border-brand-border bg-brand-soft text-brand flex h-8 w-8 items-center justify-center rounded-lg border">
                  <BookMarked className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-text-primary text-xs font-semibold">
                    Nested content card
                  </p>
                  <p className="text-text-secondary text-[11px]">
                    Surface, border, radius, and spacing tokens
                  </p>
                </div>
              </div>
              <p className="text-text-secondary mt-3 text-xs leading-relaxed">
                Prefer composition over a single mega-component. These
                primitives stay small so product teams can extend them without
                fighting abstractions.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Badge variant="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Validated
                </Badge>
                <Badge variant="info">
                  <Search className="h-3 w-3" />
                  Searchable
                </Badge>
              </div>
            </div>
            <p className="text-text-muted text-[11px] leading-relaxed">
              There is no component library dependency. The primitives use
              Tailwind utilities, semantic HTML, and a shared{' '}
              <code className="font-mono">cn()</code> helper.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
