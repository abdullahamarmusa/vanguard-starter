import { connection } from 'next/server';
import { getAiConfigSummary } from '@/lib/ai/config';
import { checkDatabase } from '@/server/db';

/**
 * Liveness and configuration report. Optional services being unconfigured is
 * not an application failure; a configured database that cannot be reached is
 * reported as degraded.
 */
export async function GET() {
  await connection();

  const database = await checkDatabase();
  const ai = getAiConfigSummary();

  return Response.json(
    {
      status: database === 'error' ? 'degraded' : 'ok',
      timestamp: new Date().toISOString(),
      checks: {
        database,
        ai: ai.configured ? 'configured' : 'not_configured',
      },
    },
    {
      headers: {
        'Cache-Control': 'no-store',
      },
    },
  );
}
