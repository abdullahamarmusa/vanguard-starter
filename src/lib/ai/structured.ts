import type { z } from 'zod';
import { AiInvalidResponseError } from './errors';
import type { ChatProvider, ChatRequest, ChatResult } from './types';

function extractJson(text: string): string {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
}

/**
 * Requests a JSON response and validates it with Zod.
 *
 * This uses the provider's JSON mode plus server-side validation. It does not
 * assume support for strict JSON-schema response formats, which vary between
 * OpenAI-compatible implementations.
 */
export async function generateStructured<T>(
  provider: ChatProvider,
  request: ChatRequest,
  schema: z.ZodType<T>,
): Promise<{ data: T; result: ChatResult }> {
  const result = await provider.complete({
    ...request,
    responseFormat: 'json',
  });

  let json: unknown;
  try {
    json = JSON.parse(extractJson(result.text));
  } catch {
    throw new AiInvalidResponseError(
      'The AI provider did not return valid JSON.',
    );
  }

  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `${issue.path.join('.') || '(root)'}: ${issue.message}`)
      .join('; ')
      .slice(0, 500);

    throw new AiInvalidResponseError(
      `The AI response did not match the expected schema: ${issues}`,
    );
  }

  return { data: parsed.data, result };
}
