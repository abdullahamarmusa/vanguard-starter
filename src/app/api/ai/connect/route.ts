/**
 * POST  /api/ai/connect
 *   Validates playground credentials, verifies the provider responds, and
 *   returns an opaque session token. The API key is accepted once here and
 *   is never returned to the browser again.
 *
 * DELETE /api/ai/connect
 *   Removes the session so the API key is purged from server memory.
 *
 * Security notes:
 * - The API key is accepted over HTTPS, used only within this request to
 *   create a provider, and stored server-side under an opaque token.
 * - The key is never echoed back, never logged, and never included in any
 *   response payload.
 * - Tokens are 32-byte cryptographic random values.
 * - Sessions expire after 2 hours.
 *
 * Deployment safety:
 * - This endpoint is intended for local development or appropriately
 *   authenticated self-hosted deployments.
 * - Before exposing it publicly add: authentication, rate limiting,
 *   request-size limits, SSRF protections on baseUrl (allowlist or
 *   private-IP blocking), abuse monitoring, and audit logging.
 */
import { connection } from 'next/server';
import { toPublicAiError } from '@/lib/ai/errors';
import { createOpenAICompatibleProvider } from '@/lib/ai/openai-compatible';
import { createSession, deleteSession } from '@/lib/ai/session-store';
import {
  playgroundConnectSchema,
  playgroundSessionTokenSchema,
} from '@/lib/validation';

function jsonError(code: string, message: string, status: number): Response {
  return Response.json({ error: { code, message } }, { status });
}

export async function POST(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(
      'invalid_request',
      'Request body must be valid JSON.',
      400,
    );
  }

  const parsed = playgroundConnectSchema.safeParse(body);
  if (!parsed.success) {
    const message =
      parsed.error.issues[0]?.message ?? 'The request is invalid.';
    return jsonError('invalid_request', message, 400);
  }

  const { baseUrl, apiKey, model } = parsed.data;

  // Build a minimal config — use conservative defaults for the probe.
  const config = {
    baseUrl: baseUrl.replace(/\/+$/, ''),
    apiKey,
    model,
    temperature: 0.3,
    maxOutputTokens: 16, // small probe response
    timeoutMs: 15_000,
    maxRetries: 0, // fail fast during connection check
  };

  // Verify the connection with a real (minimal) provider request.
  const provider = createOpenAICompatibleProvider(config);

  let verifiedModel: string;
  try {
    const result = await provider.complete({
      messages: [
        {
          role: 'user',
          content: 'Reply with the single word "connected" and nothing else.',
        },
      ],
      signal: request.signal,
    });
    verifiedModel = result.model;
  } catch (error) {
    const publicError = toPublicAiError(error);
    return jsonError(publicError.code, publicError.message, 502);
  }

  // Create a session using the production config (normal defaults).
  const sessionConfig = {
    ...config,
    maxOutputTokens: 1_024,
    timeoutMs: 60_000,
    maxRetries: 2,
  };

  let token: string;
  try {
    token = createSession(sessionConfig);
  } catch {
    return jsonError(
      'server_error',
      'Could not create a session. Try again.',
      503,
    );
  }

  // Return token + non-sensitive metadata only. The API key is not returned.
  return Response.json({
    token,
    provider: 'OpenAI-compatible',
    model: verifiedModel,
    baseUrl: baseUrl.replace(/\/+$/, '').replace(/^(https?:\/\/[^/]+).*/, '$1'),
  });
}

export async function DELETE(request: Request) {
  await connection();

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return jsonError(
      'invalid_request',
      'Request body must be valid JSON.',
      400,
    );
  }

  const parsed = playgroundSessionTokenSchema.safeParse(
    (body as Record<string, unknown>)?.token,
  );
  if (!parsed.success) {
    return jsonError('invalid_request', 'Invalid session token.', 400);
  }

  deleteSession(parsed.data);
  return Response.json({ ok: true });
}
