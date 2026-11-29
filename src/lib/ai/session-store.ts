/**
 * Short-lived in-memory store for playground provider sessions.
 *
 * Keys are opaque tokens issued by /api/ai/connect and used by /api/ai/chat
 * to look up per-request configuration without touching environment variables.
 *
 * Security properties:
 * - API keys exist only inside this map, server-side, for TTL_MS milliseconds.
 * - Tokens are 32-byte random hex strings — not predictable or forgeable.
 * - The map is NOT shared across serverless function invocations. If you
 *   deploy to a multi-process or serverless environment you must replace this
 *   with a short-TTL server-side cache (Redis, Upstash, etc.).
 * - For single-developer local use this module is sufficient and appropriate.
 */
import 'server-only';
import { randomBytes } from 'node:crypto';
import type { OpenAICompatibleConfig } from './openai-compatible';

const TTL_MS = 2 * 60 * 60 * 1_000; // 2 hours

interface SessionEntry {
  config: OpenAICompatibleConfig;
  expiresAt: number;
}

// Module-level map — lives as long as the Node.js process.
const store = new Map<string, SessionEntry>();

function purgeExpired(): void {
  const now = Date.now();
  for (const [token, entry] of store) {
    if (entry.expiresAt <= now) store.delete(token);
  }
}

/** Create a new session and return its opaque token. */
export function createSession(config: OpenAICompatibleConfig): string {
  purgeExpired();

  // Refuse to store if the map is unusually large (runaway creation).
  if (store.size >= 1_000) {
    throw new Error('Session store is at capacity.');
  }

  const token = randomBytes(32).toString('hex');
  store.set(token, { config, expiresAt: Date.now() + TTL_MS });
  return token;
}

/** Look up a session. Returns null for unknown or expired tokens. */
export function getSession(token: string): OpenAICompatibleConfig | null {
  purgeExpired();
  const entry = store.get(token);
  if (!entry || entry.expiresAt <= Date.now()) {
    store.delete(token);
    return null;
  }
  return entry.config;
}

/** Explicitly remove a session. Safe to call with an unknown token. */
export function deleteSession(token: string): void {
  store.delete(token);
}
