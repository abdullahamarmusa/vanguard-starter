import type { Metadata } from 'next';
import { connection } from 'next/server';
import { PlaygroundClient } from '@/features/playground/playground-client';
import { getAiConfigSummary } from '@/lib/ai/config';

export const metadata: Metadata = {
  title: 'AI playground',
  description:
    'Stream a response from a configured OpenAI-compatible provider through the starter AI boundary.',
};

// Provider configuration is request-time data. This demo route is allowed to
// block so the client never renders a misleading provider state.
export const instant = false;

export default async function PlaygroundPage() {
  await connection();

  const summary = getAiConfigSummary();

  return (
    <PlaygroundClient
      configured={summary.configured}
      provider={summary.provider}
      model={summary.model}
      issue={summary.issue}
    />
  );
}
