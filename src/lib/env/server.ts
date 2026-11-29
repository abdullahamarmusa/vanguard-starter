import 'server-only';
import { z } from 'zod';

const postgresUrl = z
  .string()
  .trim()
  .refine(
    (value) =>
      value.startsWith('postgres://') || value.startsWith('postgresql://'),
    'Must be a PostgreSQL connection string.',
  );

/** Returns the runtime database URL, or `null` when persistence is disabled. */
export function getDatabaseUrl(): string | null {
  const value = process.env.DATABASE_URL?.trim();

  if (!value) return null;

  const parsed = postgresUrl.safeParse(value);

  if (!parsed.success) {
    throw new Error(
      'DATABASE_URL must be a valid PostgreSQL connection string.',
    );
  }

  return parsed.data;
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim());
}
