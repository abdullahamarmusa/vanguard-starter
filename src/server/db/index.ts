import 'server-only';
import { sql } from 'drizzle-orm';
import { drizzle } from 'drizzle-orm/postgres-js';
import postgres, { type Sql } from 'postgres';
import { getDatabaseUrl, isDatabaseConfigured } from '@/lib/env/server';
import * as schema from './schema';

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'DATABASE_URL is not set. Add it to .env and run `pnpm db:migrate`, or use a feature that does not need persistence.',
    );
    this.name = 'DatabaseNotConfiguredError';
  }
}

const globalForDatabase = globalThis as typeof globalThis & {
  vanguardStarterSql?: Sql;
};

export { isDatabaseConfigured };

/**
 * Lazily creates a single connection pool per process. Importing this module
 * never opens a connection, so the app builds and runs without a database.
 */
export function getDb() {
  const connectionString = getDatabaseUrl();

  if (!connectionString) {
    throw new DatabaseNotConfiguredError();
  }

  globalForDatabase.vanguardStarterSql ??= postgres(connectionString, {
    max: 10,
    connect_timeout: 10,
    idle_timeout: 20,
  });

  return drizzle(globalForDatabase.vanguardStarterSql, { schema });
}

export async function checkDatabase(): Promise<
  'ok' | 'not_configured' | 'error'
> {
  if (!isDatabaseConfigured()) return 'not_configured';

  try {
    await getDb().execute(sql`select 1`);
    return 'ok';
  } catch {
    return 'error';
  }
}
