import type { Metadata } from 'next';
import { connection } from 'next/server';
import { PromptManager } from '@/features/prompts/prompt-manager';
import { PromptsUnavailable } from '@/features/prompts/prompts-unavailable';
import { isDatabaseConfigured } from '@/server/db';
import { listPrompts } from '@/server/db/prompts';

export const metadata: Metadata = {
  title: 'Saved prompts',
  description:
    'A PostgreSQL-backed prompt library demonstrating the full persistence path.',
};

// Database availability and prompt rows are request-time data.
export const instant = false;

export default async function PromptsPage() {
  await connection();

  if (!isDatabaseConfigured()) {
    return <PromptsUnavailable reason="not_configured" />;
  }

  let prompts: Array<{
    id: string;
    title: string;
    body: string;
    createdAt: string;
  }>;

  try {
    const rows = await listPrompts();
    prompts = rows.map((prompt) => ({
      id: prompt.id,
      title: prompt.title,
      body: prompt.body,
      createdAt: prompt.createdAt.toISOString(),
    }));
  } catch (error) {
    console.error('Failed to load prompts:', error);
    return <PromptsUnavailable reason="error" />;
  }

  return <PromptManager prompts={prompts} />;
}
