'use client';

/**
 * Playground client — BYOK (bring-your-own-key) AI chat interface.
 *
 * Session lifecycle:
 *   idle → connecting → connected → (expired | error | idle via disconnect)
 *
 * Credential security:
 * - API keys are POSTed to /api/ai/connect ONCE, verified against the real
 *   provider, and stored server-side under an opaque 64-hex token.
 * - The token (not the key) lives in React state. It is gone on page reload.
 * - Chat requests include the token in `x-playground-token`; the server
 *   resolves the config and calls the provider. The key never reaches the
 *   browser after the initial POST.
 * - On Disconnect the token is explicitly invalidated via DELETE /api/ai/connect.
 * - There is NO useEffect cleanup that could fire in React Strict Mode and
 *   delete the session before the first chat request completes.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Bot,
  Check,
  CircleStop,
  Edit2,
  Eraser,
  ExternalLink,
  Gauge,
  Loader2,
  Plug,
  Sparkles,
  TriangleAlert,
  User,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { CodeBlock } from '@/components/shared/code-block';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input, Textarea } from '@/components/ui/input';
import { DOCS } from '@/lib/constants';
import { cn } from '@/lib/utils';

// ─── Types ───────────────────────────────────────────────────────────────────

interface PlaygroundMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
}

interface Usage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

type ChatEvent =
  | { type: 'delta'; text: string }
  | {
      type: 'done';
      model?: string;
      finishReason?: string | null;
      usage?: Usage | null;
    }
  | { type: 'error'; code: string; message: string };

/** Explicit state machine — never conflate Connected with Expired. */
type ConnectionState = 'idle' | 'connecting' | 'connected' | 'error';

interface ActiveSession {
  /**
   * Opaque server-issued token. Empty string means "use server env config" —
   * no token header is sent and the chat route falls back to env variables.
   */
  token: string;
  provider: string;
  model: string;
  baseUrlHost: string;
}

interface ConfigForm {
  baseUrl: string;
  apiKey: string;
  model: string;
}

// ─── SSE reader ──────────────────────────────────────────────────────────────

async function* readSse(
  body: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer = (buffer + decoder.decode(value, { stream: true })).replace(
        /\r\n/g,
        '\n',
      );

      let boundary = buffer.indexOf('\n\n');
      while (boundary !== -1) {
        const rawEvent = buffer.slice(0, boundary);
        buffer = buffer.slice(boundary + 2);

        const data = rawEvent
          .split('\n')
          .filter((line) => line.startsWith('data:'))
          .map((line) => line.slice(5).replace(/^ /, ''))
          .join('\n');

        if (data) yield data;
        boundary = buffer.indexOf('\n\n');
      }
    }
  } finally {
    reader.releaseLock();
  }
}

// ─── Configuration panel ─────────────────────────────────────────────────────

function ConfigPanel({
  envConfigured,
  envProvider,
  envModel,
  onSessionReady,
}: {
  envConfigured: boolean;
  envProvider: string;
  envModel: string | null;
  onSessionReady: (session: ActiveSession) => void;
}) {
  const [form, setForm] = useState<ConfigForm>({
    baseUrl: 'https://api.openai.com/v1',
    apiKey: '',
    model: '',
  });
  const [connecting, setConnecting] = useState(false);
  const [connectError, setConnectError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(!envConfigured);

  const connect = async () => {
    const { baseUrl, apiKey, model } = form;
    if (!baseUrl.trim() || !apiKey.trim() || !model.trim()) return;

    setConnecting(true);
    setConnectError(null);

    try {
      const response = await fetch('/api/ai/connect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // The API key is transmitted here and never stored in the browser.
        body: JSON.stringify({ baseUrl, apiKey, model }),
      });

      const data = (await response.json()) as
        | { token: string; provider: string; model: string; baseUrl: string }
        | { error: { message: string } };

      if (!response.ok || 'error' in data) {
        setConnectError(
          'error' in data
            ? data.error.message
            : `Connection failed (HTTP ${response.status}).`,
        );
        return;
      }

      // Clear the apiKey from local form state once it has been accepted.
      setForm((prev) => ({ ...prev, apiKey: '' }));

      onSessionReady({
        token: data.token,
        provider: data.provider,
        model: data.model,
        baseUrlHost: data.baseUrl,
      });
    } catch {
      setConnectError('Could not reach the server. Check your network.');
    } finally {
      setConnecting(false);
    }
  };

  const useEnvConfig = () => {
    // No session token — the chat route falls back to server env variables.
    onSessionReady({
      token: '',
      provider: envProvider,
      model: envModel ?? '',
      baseUrlHost: 'server environment',
    });
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2.5">
          <div className="border-brand-border bg-brand-soft text-brand flex h-8 w-8 items-center justify-center rounded-lg border">
            <Plug className="h-4 w-4" />
          </div>
          <div>
            <CardTitle>Connect a provider</CardTitle>
            <p className="text-text-secondary mt-0.5 text-[11px]">
              Your API key is sent once to the server and never stored in the
              browser.
            </p>
          </div>
        </div>
        <Badge variant={envConfigured ? 'success' : 'default'}>
          {envConfigured ? 'Env configured' : 'No env config'}
        </Badge>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Use server env config if available */}
        {envConfigured && !showForm && (
          <div className="space-y-3">
            <div className="rounded-card border-border-subtle bg-elevated divide-border-subtle divide-y overflow-hidden border">
              {[
                ['Provider', envProvider],
                ['Model', envModel ?? 'not set'],
                ['Credentials', 'Server environment (AI_API_KEY)'],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="flex items-center justify-between gap-4 px-4 py-2.5"
                >
                  <span className="text-text-secondary text-xs">{label}</span>
                  <span className="text-text-primary max-w-[55%] truncate font-mono text-[11px]">
                    {value}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex flex-wrap gap-2.5">
              <Button onClick={useEnvConfig} className="flex-1 sm:flex-none">
                <Wifi className="h-3.5 w-3.5" />
                Use server configuration
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowForm(true)}
              >
                <Edit2 className="h-3.5 w-3.5" />
                Use different credentials
              </Button>
            </div>
          </div>
        )}

        {/* Manual credential form */}
        {(!envConfigured || showForm) && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void connect();
            }}
            className="space-y-4"
          >
            {envConfigured && showForm && (
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-text-secondary hover:text-text-primary flex items-center gap-1.5 text-xs transition-colors"
              >
                <X className="h-3.5 w-3.5" />
                Cancel — use server configuration instead
              </button>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label
                  htmlFor="pg-base-url"
                  className="text-text-primary mb-1.5 block text-xs font-medium"
                >
                  API Base URL
                </label>
                <Input
                  id="pg-base-url"
                  type="url"
                  value={form.baseUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, baseUrl: e.target.value }))
                  }
                  placeholder="https://api.openai.com/v1"
                  autoComplete="off"
                  required
                />
                <p className="text-text-muted mt-1 text-[11px]">
                  Any OpenAI-compatible endpoint. Only the host is shown after
                  connecting; the full URL is not stored.
                </p>
              </div>

              <div>
                <label
                  htmlFor="pg-model"
                  className="text-text-primary mb-1.5 block text-xs font-medium"
                >
                  Model ID
                </label>
                <Input
                  id="pg-model"
                  value={form.model}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, model: e.target.value }))
                  }
                  placeholder="gpt-4o-mini"
                  autoComplete="off"
                  required
                />
              </div>

              <div>
                <label
                  htmlFor="pg-api-key"
                  className="text-text-primary mb-1.5 block text-xs font-medium"
                >
                  API Key
                </label>
                <Input
                  id="pg-api-key"
                  type="password"
                  value={form.apiKey}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, apiKey: e.target.value }))
                  }
                  placeholder="sk-…"
                  autoComplete="off"
                  required
                />
              </div>
            </div>

            {connectError && (
              <div
                role="alert"
                className="border-danger/30 bg-danger/8 text-danger flex items-start gap-2 rounded-lg border px-3 py-2.5 text-xs"
              >
                <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {connectError}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-3">
              <Button
                type="submit"
                loading={connecting}
                disabled={
                  connecting ||
                  !form.baseUrl.trim() ||
                  !form.apiKey.trim() ||
                  !form.model.trim()
                }
              >
                {connecting ? (
                  'Verifying…'
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5" />
                    Connect and verify
                  </>
                )}
              </Button>
              <p className="text-text-muted text-[11px]">
                A minimal test request verifies the connection before chatting.
              </p>
            </div>

            <div className="border-border-subtle rounded-lg border p-4 text-[11px] leading-relaxed">
              <p className="text-text-primary font-semibold">
                How to get an API key
              </p>
              <ul className="text-text-secondary mt-2 space-y-1">
                <li>
                  <strong>OpenAI:</strong>{' '}
                  <a
                    href="https://platform.openai.com/api-keys"
                    target="_blank"
                    rel="noreferrer"
                    className="text-brand hover:underline"
                  >
                    platform.openai.com/api-keys
                  </a>
                </li>
                <li>
                  <strong>Groq, Together, Mistral, etc.:</strong> Any
                  OpenAI-compatible endpoint works.
                </li>
                <li>
                  <strong>Ollama (local):</strong>{' '}
                  <code className="font-mono">http://localhost:11434/v1</code>
                </li>
              </ul>
            </div>
          </form>
        )}

        <div className="border-border-subtle rounded-lg border p-3 text-[11px] leading-relaxed">
          <p className="text-text-primary font-semibold">Security</p>
          <p className="text-text-muted mt-1">
            Your API key is transmitted once to this server over HTTPS, verified
            against the real provider endpoint, and stored server-side under an
            opaque token that expires in 2 hours. It is never stored in your
            browser, returned in any response, or logged.
          </p>
          <p className="text-text-muted mt-2">
            <strong className="text-text-secondary">Local use only.</strong>{' '}
            Before hosting publicly, add authentication, rate limiting, SSRF
            protection on the base URL field, and abuse monitoring.{' '}
            <a
              href={DOCS.configuration}
              target="_blank"
              rel="noreferrer"
              className="text-brand inline-flex items-center gap-0.5 hover:underline"
            >
              Docs
              <ExternalLink className="h-2.5 w-2.5" />
            </a>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Chat panel ──────────────────────────────────────────────────────────────

const STARTERS = [
  'Explain the AI boundary in this starter.',
  'How do I add a validated tool to the agent loop?',
  'Draft a short README section for the prompts feature.',
];

function ChatPanel({
  session,
  onDisconnect,
}: {
  session: ActiveSession;
  onDisconnect: () => void;
}) {
  const [messages, setMessages] = useState<PlaygroundMessage[]>([
    {
      id: 0,
      role: 'assistant',
      content:
        'Connected. Ask a question to see streaming text, or try one of the starter prompts below.',
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const [meta, setMeta] = useState<{
    model: string;
    usage: Usage | null;
    finishReason: string | null;
    durationMs: number | null;
  } | null>(null);

  const nextId = useRef(2);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Keep a stable ref to messages so send() doesn't need it as a useCallback dep.
  const messagesRef = useRef(messages);
  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);

  // Keep a stable ref to the session token so send() always uses the latest.
  const sessionRef = useRef(session);
  useEffect(() => {
    sessionRef.current = session;
  }, [session]);

  // Auto-scroll to bottom on new content.
  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, streaming]);

  // NOTE: There is intentionally NO useEffect cleanup that deletes the session.
  // React Strict Mode double-invokes effects in development; a cleanup would
  // fire immediately after mount and delete the session before the first chat
  // request. The 2-hour server-side TTL is the safety mechanism. Explicit
  // deletion happens only via the Disconnect button (onDisconnect prop).

  const stop = () => {
    abortRef.current?.abort();
  };

  const reset = () => {
    if (streaming) return;
    setMessages([
      {
        id: 0,
        role: 'assistant',
        content: 'Conversation cleared. Ask a new question to start again.',
      },
    ]);
    setMeta(null);
    setError(null);
    setSessionExpired(false);
    setInput('');
    nextId.current = 2;
  };

  /**
   * send is stable (no deps that change on every render). It reads the latest
   * messages and session via refs so it doesn't need them as useCallback deps.
   */
  const send = useCallback(async (raw: string) => {
    const text = raw.trim();
    if (!text) return;

    // Read current state via refs — avoids stale closure issues.
    const currentSession = sessionRef.current;

    const userMessage: PlaygroundMessage = {
      id: nextId.current++,
      role: 'user',
      content: text,
    };
    const assistantId = nextId.current++;

    // Build history from ref to avoid dep on messages state.
    const history = [...messagesRef.current, userMessage]
      .slice(-30)
      .map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [
      ...prev,
      userMessage,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setInput('');
    setError(null);
    setMeta(null);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;
    const startedAt = Date.now();

    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };

      // Send the session token only when developer credentials are active.
      // Empty token means the chat route should use server env variables.
      if (currentSession.token) {
        headers['x-playground-token'] = currentSession.token;
      }

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: { code?: string; message?: string };
        } | null;

        if (payload?.error?.code === 'session_expired') {
          setSessionExpired(true);
        }

        throw new Error(
          payload?.error?.message ??
            `The chat request failed with HTTP ${response.status}.`,
        );
      }

      if (!response.body) {
        throw new Error('The server returned an empty response body.');
      }

      for await (const data of readSse(response.body)) {
        if (data === '[DONE]') break;

        let event: ChatEvent;
        try {
          event = JSON.parse(data) as ChatEvent;
        } catch {
          continue;
        }

        if (event.type === 'delta') {
          const delta = event.text;
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantId ? { ...m, content: m.content + delta } : m,
            ),
          );
        }

        if (event.type === 'done') {
          setMeta({
            model: event.model ?? currentSession.model,
            usage: event.usage ?? null,
            finishReason: event.finishReason ?? null,
            durationMs: Date.now() - startedAt,
          });
        }

        if (event.type === 'error') {
          setError(event.message);
        }
      }
    } catch (err) {
      if (!controller.signal.aborted) {
        setError(
          err instanceof Error ? err.message : 'The chat request failed.',
        );
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      textareaRef.current?.focus();
    }
  }, []); // stable — reads state via refs

  const canSend = !streaming && !sessionExpired && input.trim().length > 0;

  return (
    <div className="space-y-5">
      {/* Active session banner */}
      <div
        className={cn(
          'border-border-subtle bg-surface flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-3',
          sessionExpired && 'border-warning/40 bg-warning/5',
        )}
      >
        <div className="flex items-center gap-3">
          <span
            className={cn(
              'flex h-7 w-7 items-center justify-center rounded-full',
              sessionExpired
                ? 'bg-warning/12 text-warning'
                : 'bg-success/12 text-success',
            )}
            style={
              sessionExpired
                ? {
                    backgroundColor:
                      'color-mix(in srgb, var(--warning) 12%, transparent)',
                    color: 'var(--warning)',
                  }
                : {
                    backgroundColor:
                      'color-mix(in srgb, var(--success) 12%, transparent)',
                    color: 'var(--success)',
                  }
            }
          >
            {sessionExpired ? (
              <WifiOff className="h-3.5 w-3.5" />
            ) : (
              <Wifi className="h-3.5 w-3.5" />
            )}
          </span>
          <div>
            <p className="text-text-primary text-xs font-semibold">
              {sessionExpired
                ? 'Session expired'
                : `${session.provider} · ${session.model}`}
            </p>
            <p className="text-text-muted text-[11px]">
              {sessionExpired
                ? 'Disconnect and reconnect to start a new session.'
                : session.baseUrlHost}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!sessionExpired && (
            <Button
              variant="ghost"
              size="xs"
              onClick={reset}
              disabled={streaming}
            >
              <Eraser className="h-3.5 w-3.5" />
              Clear
            </Button>
          )}
          <Button
            variant={sessionExpired ? 'primary' : 'outline'}
            size="xs"
            onClick={onDisconnect}
            disabled={streaming}
          >
            {sessionExpired ? (
              <>
                <Wifi className="h-3.5 w-3.5" />
                Reconnect
              </>
            ) : (
              <>
                <WifiOff className="h-3.5 w-3.5" />
                Disconnect
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Conversation card */}
      <Card className="flex min-h-[560px] flex-col">
        <CardHeader className="border-border-subtle border-b">
          <div className="flex items-center gap-2.5">
            <span className="border-brand-border bg-brand-soft text-brand flex h-8 w-8 items-center justify-center rounded-lg border">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <CardTitle>Conversation</CardTitle>
              <p className="text-text-secondary mt-0.5 text-[11px]">
                Streaming over server-sent events
              </p>
            </div>
          </div>
          <Badge
            variant={
              streaming ? 'info' : sessionExpired ? 'warning' : 'default'
            }
          >
            {streaming ? 'Streaming' : sessionExpired ? 'Expired' : 'Idle'}
          </Badge>
        </CardHeader>

        <div
          ref={scrollRef}
          className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-5 sm:px-5"
          aria-live="polite"
          aria-label="Conversation messages"
        >
          {messages.map((message) => (
            <div
              key={message.id}
              className={cn(
                'flex gap-3',
                message.role === 'user' ? 'justify-end' : 'justify-start',
              )}
            >
              {message.role === 'assistant' && (
                <span className="border-border-subtle bg-elevated text-brand mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border">
                  <Bot className="h-3.5 w-3.5" />
                </span>
              )}
              <div
                className={cn(
                  'max-w-[85%] rounded-xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap',
                  message.role === 'user'
                    ? 'bg-brand text-brand-foreground'
                    : 'border-border-subtle bg-app/60 text-text-primary border',
                )}
              >
                {message.content || (
                  <span className="text-text-muted inline-flex items-center gap-1.5 text-xs">
                    <Loader2 className="h-3 w-3 animate-spin" />
                    Waiting for first token…
                  </span>
                )}
              </div>
              {message.role === 'user' && (
                <span className="border-border-subtle bg-elevated text-text-secondary mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border">
                  <User className="h-3.5 w-3.5" />
                </span>
              )}
            </div>
          ))}
        </div>

        {error && (
          <div
            role="alert"
            className="border-danger/30 bg-danger/8 text-danger mx-4 mb-3 flex items-start gap-2 rounded-lg border px-3 py-2 text-xs sm:mx-5"
          >
            <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="border-border-subtle border-t p-3 sm:p-4">
          {messages.length === 1 && !sessionExpired && (
            <div className="mb-3 flex flex-wrap gap-2">
              {STARTERS.map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => void send(starter)}
                  disabled={streaming}
                  className="rounded-btn border-border-subtle bg-app/60 text-text-secondary hover:border-brand-border hover:text-text-primary border px-2.5 py-1.5 text-[11px] transition-colors disabled:pointer-events-none disabled:opacity-50"
                >
                  {starter}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void send(input);
            }}
            className="flex items-end gap-2"
          >
            <label htmlFor="chat-input" className="sr-only">
              Message
            </label>
            <Textarea
              id="chat-input"
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void send(input);
                }
              }}
              rows={2}
              placeholder={
                sessionExpired
                  ? 'Session expired — click Reconnect above to continue.'
                  : 'Ask a question. Enter sends, Shift+Enter adds a line.'
              }
              disabled={streaming || sessionExpired}
              className="min-h-[52px] resize-none"
            />
            {streaming ? (
              <Button
                type="button"
                variant="danger"
                onClick={stop}
                className="h-[52px] shrink-0"
                aria-label="Stop generating"
              >
                <CircleStop className="h-4 w-4" />
                Stop
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={!canSend}
                className="h-[52px] shrink-0"
              >
                <ArrowUp className="h-4 w-4" />
                Send
              </Button>
            )}
          </form>

          {meta && (
            <p className="text-text-muted mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[10px]">
              <span className="inline-flex items-center gap-1">
                <Gauge className="h-3 w-3" />
                {meta.model}
              </span>
              {meta.durationMs !== null && (
                <span>{(meta.durationMs / 1_000).toFixed(1)}s</span>
              )}
              {meta.usage ? (
                <span>
                  {meta.usage.totalTokens} tokens ({meta.usage.promptTokens}
                  &thinsp;in&thinsp;/&thinsp;{meta.usage.completionTokens}
                  &thinsp;out)
                </span>
              ) : (
                <span className="italic opacity-60">
                  token count unavailable
                </span>
              )}
              {meta.finishReason && <span>{meta.finishReason}</span>}
            </p>
          )}
        </div>
      </Card>
    </div>
  );
}

// ─── Info sidebar ─────────────────────────────────────────────────────────────

function InfoSidebar() {
  return (
    <div className="space-y-5">
      <Card>
        <CardHeader>
          <CardTitle>What this demonstrates</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2.5">
            {[
              'Provider-neutral chat completions',
              'Developer credentials stay server-side only',
              'SSE streaming to the browser',
              'Typed error mapping without leaking provider bodies',
              'Usage metadata when the provider supplies it',
              'Request duration measurement',
            ].map((item) => (
              <li
                key={item}
                className="text-text-secondary flex items-start gap-2 text-xs"
              >
                <Check className="text-brand mt-0.5 h-3.5 w-3.5 shrink-0" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-text-muted border-border-subtle mt-4 border-t pt-3 text-[11px] leading-relaxed">
            Chat history is kept in browser memory only. It is not persisted to
            the database and not sent anywhere except the chat API route.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Deployment safety</CardTitle>
          <Badge variant="warning">Important</Badge>
        </CardHeader>
        <CardContent className="space-y-2.5 text-[11px] leading-relaxed">
          <p className="text-text-secondary">
            This playground is designed for local development or appropriately
            authenticated self-hosted deployments. It is not production-safe as
            a public endpoint.
          </p>
          <ul className="text-text-muted mt-2 space-y-1">
            {[
              'Authentication on /api/ai/connect and /api/ai/chat',
              'Per-user rate limiting',
              'Request size limits',
              'SSRF protection on the base URL field',
              'Abuse monitoring and audit logging',
              'Provider endpoint allowlist or validation',
            ].map((item) => (
              <li key={item} className="flex items-start gap-1.5">
                <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-current opacity-50" />
                {item}
              </li>
            ))}
          </ul>
          <a
            href={DOCS.configuration}
            target="_blank"
            rel="noreferrer"
            className="text-brand mt-1 inline-flex items-center gap-1 text-[11px] hover:underline"
          >
            Configuration guide
            <ExternalLink className="h-2.5 w-2.5" />
          </a>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Credential handling</CardTitle>
        </CardHeader>
        <CardContent className="space-y-1.5 text-[11px] leading-relaxed">
          {[
            ['localStorage / sessionStorage', 'Never used'],
            ['IndexedDB / cookies', 'Never used'],
            ['Browser memory (React state)', 'Token only, not the key'],
            ['Server memory', 'Key + TTL, opaque token returned'],
            ['API responses', 'Token only, key never echoed'],
            ['Server logs', 'Key never logged'],
          ].map(([label, value]) => (
            <div key={label} className="flex items-start justify-between gap-3">
              <span className="text-text-secondary">{label}</span>
              <span className="text-text-primary shrink-0 font-medium">
                {value}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Provider compatibility</CardTitle>
          <Badge variant="brand">OpenAI-compatible</Badge>
        </CardHeader>
        <CardContent>
          <CodeBlock
            code={`AI_BASE_URL=https://api.openai.com/v1\nAI_API_KEY=sk-…\nAI_MODEL=gpt-4o-mini`}
            label=".env"
          />
          <p className="text-text-muted mt-3 text-[11px] leading-relaxed">
            Any endpoint that speaks the OpenAI Chat Completions wire format
            works. Groq, Together AI, Fireworks, Mistral, Ollama (local), and
            custom self-hosted models are all supported.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

// ─── Root export ─────────────────────────────────────────────────────────────

export function PlaygroundClient({
  configured,
  provider,
  model,
}: {
  configured: boolean;
  provider: string;
  model: string | null;
  issue: 'missing_credentials' | 'invalid_configuration' | null;
}) {
  const [connectionState, setConnectionState] =
    useState<ConnectionState>('idle');
  const [session, setSession] = useState<ActiveSession | null>(null);

  const handleSessionReady = (s: ActiveSession) => {
    setSession(s);
    setConnectionState('connected');
  };

  const handleDisconnect = useCallback(async () => {
    const currentSession = session;
    // Transition to idle immediately so the UI reflects the new state.
    setSession(null);
    setConnectionState('idle');

    // Best-effort server-side cleanup. The 2-hour TTL is the safety net.
    if (currentSession?.token) {
      await fetch('/api/ai/connect', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: currentSession.token }),
      }).catch(() => {
        /* ignore — TTL will clean up */
      });
    }
  }, [session]);

  const isConnected = connectionState === 'connected' && session !== null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI playground"
        description="Supply your own provider credentials to test real streaming conversations. Credentials are sent to the server once and never stored in the browser."
        badge={
          <Badge
            variant={isConnected ? 'success' : configured ? 'brand' : 'warning'}
          >
            {isConnected
              ? 'Connected'
              : configured
                ? 'Env configured'
                : 'Not configured'}
          </Badge>
        }
      />

      <div className="grid min-w-0 gap-6 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          {isConnected ? (
            <ChatPanel
              session={session}
              onDisconnect={() => void handleDisconnect()}
            />
          ) : (
            <ConfigPanel
              envConfigured={configured}
              envProvider={provider}
              envModel={model}
              onSessionReady={handleSessionReady}
            />
          )}
        </div>

        <div className="min-w-0 xl:col-span-4">
          <InfoSidebar />
        </div>
      </div>
    </div>
  );
}
