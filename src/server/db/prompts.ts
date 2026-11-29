import 'server-only';
import { desc, eq } from 'drizzle-orm';
import type { PromptInput } from '@/lib/validation';
import { getDb } from './index';
import { prompts, type Prompt } from './schema';

export type { Prompt } from './schema';

export async function listPrompts(limit = 50): Promise<Prompt[]> {
  return getDb()
    .select()
    .from(prompts)
    .orderBy(desc(prompts.createdAt))
    .limit(limit);
}

export async function createPrompt(input: PromptInput): Promise<Prompt> {
  const [created] = await getDb().insert(prompts).values(input).returning();

  return created;
}

export async function deletePrompt(id: string): Promise<boolean> {
  const deleted = await getDb()
    .delete(prompts)
    .where(eq(prompts.id, id))
    .returning({ id: prompts.id });

  return deleted.length > 0;
}
