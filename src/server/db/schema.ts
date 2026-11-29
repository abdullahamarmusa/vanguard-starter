import { index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * A deliberately small example table. It demonstrates the full persistence
 * path (schema → migration → repository → server action → UI) without
 * imposing a product domain. Replace it with your own tables.
 */
export const prompts = pgTable(
  'prompts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index('prompts_created_at_idx').on(table.createdAt)],
);

export type Prompt = typeof prompts.$inferSelect;
export type NewPrompt = typeof prompts.$inferInsert;
