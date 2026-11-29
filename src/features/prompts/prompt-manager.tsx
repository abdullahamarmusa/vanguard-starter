'use client';

import { useActionState, useEffect, useRef } from 'react';
import {
  BookMarked,
  CheckCircle2,
  Database,
  Plus,
  TriangleAlert,
} from 'lucide-react';
import { createPromptAction } from '@/app/actions/prompts';
import { PageHeader } from '@/components/shared/page-header';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Input, Textarea } from '@/components/ui/input';
import { DeletePromptButton } from '@/features/prompts/delete-prompt-button';
import type { PromptActionState, PromptView } from '@/features/prompts/types';

const INITIAL: PromptActionState = { status: 'idle', message: '' };

export function PromptManager({ prompts }: { prompts: PromptView[] }) {
  const [state, formAction, pending] = useActionState(
    createPromptAction,
    INITIAL,
  );
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (state.status === 'success') formRef.current?.reset();
  }, [state]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Saved prompts"
        description="A complete persistence example: Drizzle schema, generated migration, repository, server actions, and a UI that degrades gracefully when PostgreSQL is not configured."
        badge={<Badge variant="success">Database connected</Badge>}
        actions={<Badge>{prompts.length} saved</Badge>}
      />

      <div className="grid gap-5 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2.5">
              <span className="border-brand-border bg-brand-soft text-brand flex h-8 w-8 items-center justify-center rounded-lg border">
                <Plus className="h-4 w-4" />
              </span>
              <div>
                <CardTitle>New prompt</CardTitle>
                <p className="text-text-secondary mt-0.5 text-[11px]">
                  Validated on the server with Zod
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form ref={formRef} action={formAction} className="space-y-4">
              <div>
                <label
                  htmlFor="prompt-title"
                  className="text-text-primary mb-1.5 block text-xs font-medium"
                >
                  Title
                </label>
                <Input
                  id="prompt-title"
                  name="title"
                  maxLength={120}
                  placeholder="e.g., Support triage"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="prompt-body"
                  className="text-text-primary mb-1.5 block text-xs font-medium"
                >
                  Prompt
                </label>
                <Textarea
                  id="prompt-body"
                  name="body"
                  rows={8}
                  maxLength={8000}
                  placeholder="Write the reusable instruction..."
                  required
                  className="resize-y"
                />
                <p className="text-text-muted mt-1 text-[10px]">
                  Stored as plain text. Rendering, templating, and versioning
                  are intentionally left to your product.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Button type="submit" loading={pending}>
                  <Plus className="h-4 w-4" />
                  Save prompt
                </Button>
                {state.status !== 'idle' && (
                  <p
                    role="status"
                    className={
                      state.status === 'success'
                        ? 'text-success inline-flex items-center gap-1.5 text-xs'
                        : 'text-danger inline-flex items-center gap-1.5 text-xs'
                    }
                  >
                    {state.status === 'success' ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <TriangleAlert className="h-3.5 w-3.5" />
                    )}
                    {state.message}
                  </p>
                )}
              </div>
            </form>
          </CardContent>
        </Card>

        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold">Library</h2>
            <span className="text-text-muted inline-flex items-center gap-1.5 font-mono text-[10px]">
              <Database className="h-3 w-3" />
              public.prompts
            </span>
          </div>

          {prompts.length === 0 ? (
            <EmptyState
              icon={<BookMarked className="h-6 w-6" />}
              title="No saved prompts yet"
              description="Create the first record to verify the full write path from a server action to PostgreSQL and back through a Server Component."
            />
          ) : (
            <ul className="space-y-3">
              {prompts.map((prompt) => (
                <li key={prompt.id}>
                  <Card className="p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h3 className="text-text-primary truncate text-sm font-semibold">
                          {prompt.title}
                        </h3>
                        <p className="text-text-muted mt-0.5 font-mono text-[10px]">
                          {prompt.createdAt.slice(0, 10)} ·{' '}
                          {prompt.id.slice(0, 8)}
                        </p>
                      </div>
                      <DeletePromptButton id={prompt.id} />
                    </div>
                    <p className="text-text-secondary border-border-subtle mt-3 line-clamp-4 border-t pt-3 text-xs leading-relaxed whitespace-pre-wrap">
                      {prompt.body}
                    </p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <p className="text-text-muted flex items-start gap-2 text-xs leading-relaxed">
        <Database className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Delete the <code className="font-mono">prompts</code> table and this
        route when you add your own domain. The migration is generated and
        versioned; do not edit applied migrations in place.
      </p>
    </div>
  );
}
