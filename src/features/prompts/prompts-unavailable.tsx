import Link from 'next/link';
import {
  ArrowRight,
  BookMarked,
  Database,
  Server,
  Terminal,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { CodeBlock } from '@/components/shared/code-block';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { DOCS } from '@/lib/constants';

const SETUP = `# 1. Provide local database settings
Copy-Item .env.example .env

# 2. Start PostgreSQL (compose reads .env)
docker compose up -d db

# 3. Apply the generated migration
pnpm db:migrate

# 4. Restart the app
pnpm dev`;

export function PromptsUnavailable({
  reason,
}: {
  reason: 'not_configured' | 'error';
}) {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved prompts"
        description="This route demonstrates the optional PostgreSQL path. It is intentionally unavailable until a database is configured, while the rest of the starter keeps working."
        badge={
          <Badge variant={reason === 'error' ? 'danger' : 'warning'}>
            {reason === 'error' ? 'Database error' : 'Database not configured'}
          </Badge>
        }
      />

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2.5">
            <span className="border-brand-border bg-brand-soft text-brand flex h-9 w-9 items-center justify-center rounded-lg border">
              <Database className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>
                {reason === 'error'
                  ? 'The database could not be reached'
                  : 'Connect PostgreSQL to enable this page'}
              </CardTitle>
              <p className="text-text-secondary mt-0.5 text-xs">
                {reason === 'error'
                  ? 'DATABASE_URL is set, but the query failed. Check that PostgreSQL is running, the migration was applied, and the runtime role has access.'
                  : 'No DATABASE_URL is present. The application, dashboard, playground, and UI kit all continue to work without persistence.'}
              </p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-5">
          <CodeBlock code={SETUP} label="local setup" />

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-btn border-border-subtle bg-app/60 border p-3">
              <p className="text-text-primary flex items-center gap-2 text-xs font-medium">
                <Server className="text-brand h-3.5 w-3.5" />
                What this route uses
              </p>
              <p className="text-text-secondary mt-1.5 text-[11px] leading-relaxed">
                Drizzle ORM, a versioned migration, a repository module, two
                server actions, and a Server Component that reads the rows.
              </p>
            </div>
            <div className="rounded-btn border-border-subtle bg-app/60 border p-3">
              <p className="text-text-primary flex items-center gap-2 text-xs font-medium">
                <Terminal className="text-brand h-3.5 w-3.5" />
                If you do not need it
              </p>
              <p className="text-text-secondary mt-1.5 text-[11px] leading-relaxed">
                Remove this route, the actions, the repository, the table, and
                the migration. Nothing else depends on them.
              </p>
            </div>
          </div>

          <div className="border-border-subtle flex flex-wrap items-center justify-between gap-3 border-t pt-4">
            <a
              href={DOCS.deployment}
              target="_blank"
              rel="noreferrer"
              className="text-brand inline-flex items-center gap-1.5 text-xs font-medium hover:underline"
            >
              Database setup and operations
              <ArrowRight className="h-3.5 w-3.5" />
            </a>
            <Link
              href="/dashboard"
              className="text-text-secondary hover:text-text-primary inline-flex items-center gap-1.5 text-xs font-medium"
            >
              <BookMarked className="h-3.5 w-3.5" />
              Return to the dashboard
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
