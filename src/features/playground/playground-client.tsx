'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Bot,
  Check,
  CircleStop,
  Eraser,
  Gauge,
  KeyRound,
  Sparkles,
  Terminal,
  User,
} from 'lucide-react';
import { PageHeader } from '@/components/shared/page-header';
import { CodeBlock } from '@/components/shared/code-block';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/input';
import { DOCS } from '@/lib/constants';
import { cn } from '@/lib/utils';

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

const STARTERS = [
  'Explain the AI boundary in this starter.',
  'How do I add a validated tool to the agent loop?',
  'Draft a short README section for the prompts feature.',
];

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

export function PlaygroundClient({
  configured,
  provider,
  model,
  issue,
}: {
  configured: boolean;
  provider: string;
  model: string | null;
  issue: 'missing_credentials' | 'invalid_configuration' | null;
}) {
  const [messages, setMessages] = useState<PlaygroundMessage[]>([
    {
      id: 0,
      role: 'assistant',
      content: configured
        ? 'The playground is connected to the configured provider. Ask a question to see streaming text, or try one of the starter prompts.'
        : 'The AI provider is not configured yet. Add AI_API_KEY and AI_MODEL to .env, restart the server, and reload this page. The setup steps are listed on the right.',
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [meta, setMeta] = useState<{
    model: string;
    usage: Usage | null;
    finishReason: string | null;
  } | null>(null);

  const nextId = useRef(1);
  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const node = scrollRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, streaming]);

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
    setInput('');
  };

  const send = async (raw: string) => {
    const text = raw.trim();
    if (!text || streaming || !configured) return;

    const userMessage: PlaygroundMessage = {
      id: nextId.current++,
      role: 'user',
      content: text,
    };
    const assistantId = nextId.current++;
    const history = [...messages, userMessage]
      .slice(-30)
      .map(({ role, content }) => ({ role, content }));

    setMessages((current) => [
      ...current,
      userMessage,
      { id: assistantId, role: 'assistant', content: '' },
    ]);
    setInput('');
    setError(null);
    setMeta(null);
    setStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: { message?: string };
        } | null;
        throw new Error(
          payload?.error?.message ??
            `The chat request failed with HTTP ${response.status}.`,
        );
      }

      if (!response.body) {
        throw new Error('The server returned an empty stream.');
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
          setMessages((current) =>
            current.map((message) =>
              message.id === assistantId
                ? { ...message, content: message.content + delta }
                : message,
            ),
          );
        }

        if (event.type === 'done') {
          setMeta({
            model: event.model ?? model ?? 'unknown',
            usage: event.usage ?? null,
            finishReason: event.finishReason ?? null,
          });
        }

        if (event.type === 'error') {
          setError(event.message);
        }
      }
    } catch (requestError) {
      if (!controller.signal.aborted) {
        setError(
          requestError instanceof Error
            ? requestError.message
            : 'The chat request failed.',
        );
      }
    } finally {
      setStreaming(false);
      abortRef.current = null;
      textareaRef.current?.focus();
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="AI playground"
        description="A minimal streaming chat client built on the provider-neutral AI boundary. The server owns credentials; the browser only receives text deltas and usage metadata."
        badge={
          <Badge variant={configured ? 'success' : 'warning'}>
            {configured ? 'Provider configured' : 'Provider not configured'}
          </Badge>
        }
        actions={
          <Button
            variant="secondary"
            size="sm"
            onClick={reset}
            disabled={streaming}
          >
            <Eraser className="h-3.5 w-3.5" />
            Clear
          </Button>
        }
      />

      {!configured && (
        <Card className="border-warning/35 bg-warning/5">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start">
            <span className="bg-warning/15 text-warning flex h-10 w-10 shrink-0 items-center justify-center rounded-lg">
              <Terminal className="h-5 w-5" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-semibold">
                {issue === 'invalid_configuration'
                  ? 'The AI configuration is invalid'
                  : 'Add an AI provider to enable chat'}
              </h2>
              <p className="text-text-secondary mt-1 text-xs leading-relaxed">
                {issue === 'invalid_configuration'
                  ? 'One or more AI environment variables failed validation. Check AI_BASE_URL, AI_TEMPERATURE, token limits, timeout, and retry settings.'
                  : 'The playground and chat API are fully implemented, but no provider credentials are present. This is the default state of the starter.'}
              </p>
              <CodeBlock
                className="mt-3"
                label=".env"
                code={`AI_BASE_URL=https://api.openai.com/v1
AI_API_KEY=your-key
AI_MODEL=your-model`}
              />
              <a
                href={DOCS.configuration}
                target="_blank"
                rel="noreferrer"
                className="text-brand mt-3 inline-flex text-xs font-medium hover:underline"
              >
                Read the configuration guide
              </a>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid min-w-0 gap-5 xl:grid-cols-12">
        <Card className="flex min-h-[560px] min-w-0 flex-col xl:col-span-8">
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
            <Badge variant={streaming ? 'info' : 'default'}>
              {streaming ? 'Streaming' : 'Idle'}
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
                      <span className="bg-brand h-1.5 w-1.5 animate-pulse rounded-full" />
                      Waiting for the first token…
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
              className="border-danger/30 bg-danger/10 text-danger mx-4 mb-3 rounded-lg border px-3 py-2 text-xs sm:mx-5"
            >
              {error}
            </div>
          )}

          <div className="border-border-subtle border-t p-3 sm:p-4">
            {configured && messages.length === 1 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {STARTERS.map((starter) => (
                  <button
                    key={starter}
                    type="button"
                    onClick={() => void send(starter)}
                    className="rounded-btn border-border-subtle bg-app/60 text-text-secondary hover:border-brand-border hover:text-text-primary border px-2.5 py-1.5 text-[11px] transition-colors"
                  >
                    {starter}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(event) => {
                event.preventDefault();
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
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' && !event.shiftKey) {
                    event.preventDefault();
                    void send(input);
                  }
                }}
                rows={2}
                placeholder={
                  configured
                    ? 'Ask a question. Enter sends, Shift+Enter adds a line.'
                    : 'Configure a provider to enable the input.'
                }
                disabled={!configured || streaming}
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
                  disabled={!configured || input.trim().length === 0}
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
                {meta.usage && (
                  <span>
                    {meta.usage.totalTokens} tokens ({meta.usage.promptTokens}{' '}
                    prompt / {meta.usage.completionTokens} completion)
                  </span>
                )}
                {meta.finishReason && <span>{meta.finishReason}</span>}
              </p>
            )}
          </div>
        </Card>

        <div className="min-w-0 space-y-5 xl:col-span-4">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
              <Badge variant={configured ? 'success' : 'default'}>
                {configured ? 'Ready' : 'Optional'}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="border-border-subtle flex items-center justify-between gap-3 border-b pb-3">
                <span className="text-text-secondary">Provider</span>
                <span className="text-text-primary font-mono text-[11px]">
                  {provider}
                </span>
              </div>
              <div className="border-border-subtle flex items-center justify-between gap-3 border-b pb-3">
                <span className="text-text-secondary">Model</span>
                <span className="text-text-primary max-w-[55%] truncate font-mono text-[11px]">
                  {model ?? 'not set'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <span className="text-text-secondary">Credentials</span>
                <span className="text-text-primary inline-flex items-center gap-1.5 font-mono text-[11px]">
                  <KeyRound className="text-text-muted h-3 w-3" />
                  server-only
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>What this demonstrates</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2.5">
                {[
                  'Provider-neutral chat completions',
                  'Server-side credential handling',
                  'SSE streaming to the browser',
                  'Typed error mapping without provider bodies',
                  'Usage metadata when the provider supplies it',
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
                Chat history is kept in browser memory only. It is not persisted
                and is not sent anywhere except the chat API route.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Boundaries</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-[11px] leading-relaxed">
              <p className="text-text-secondary">
                This route is a demonstration, not a production gateway. Add
                authentication, per-user rate limits, request logging, and abuse
                controls before exposing it publicly.
              </p>
              <p className="text-text-muted">
                Model output is untrusted. Validate structured output with Zod
                and never execute model-provided text as code or SQL.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
