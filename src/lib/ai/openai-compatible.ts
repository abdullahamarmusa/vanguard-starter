import { z } from 'zod';
import {
  AiAbortError,
  AiInvalidResponseError,
  AiProviderError,
  AiTimeoutError,
} from './errors';
import type {
  ChatMessage,
  ChatProvider,
  ChatRequest,
  ChatResult,
  ChatStreamEvent,
  ChatUsage,
  ToolCall,
} from './types';

export interface OpenAICompatibleConfig {
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxOutputTokens: number;
  timeoutMs: number;
  maxRetries: number;
}

export interface OpenAICompatibleDependencies {
  fetch?: typeof fetch;
  sleep?: (ms: number) => Promise<void>;
}

const wireUsageSchema = z
  .object({
    prompt_tokens: z.number().optional(),
    completion_tokens: z.number().optional(),
    total_tokens: z.number().optional(),
  })
  .optional();

const wireToolCallSchema = z.object({
  id: z.string(),
  type: z.string().optional(),
  function: z.object({
    name: z.string(),
    arguments: z.string(),
  }),
});

const wireCompletionSchema = z.object({
  model: z.string().optional(),
  choices: z
    .array(
      z.object({
        message: z.object({
          content: z.string().nullable().optional(),
          tool_calls: z.array(wireToolCallSchema).optional(),
        }),
        finish_reason: z.string().nullable().optional(),
      }),
    )
    .min(1),
  usage: wireUsageSchema,
  error: z.object({ message: z.string().optional() }).loose().optional(),
});

const wireStreamChunkSchema = z.object({
  model: z.string().optional(),
  choices: z
    .array(
      z.object({
        delta: z
          .object({
            content: z.string().nullable().optional(),
            tool_calls: z
              .array(
                z.object({
                  index: z.number().int().nonnegative(),
                  id: z.string().optional(),
                  function: z
                    .object({
                      name: z.string().optional(),
                      arguments: z.string().optional(),
                    })
                    .optional(),
                }),
              )
              .optional(),
          })
          .optional(),
        finish_reason: z.string().nullable().optional(),
      }),
    )
    .optional(),
  usage: wireUsageSchema,
  error: z.object({ message: z.string().optional() }).loose().optional(),
});

function mapUsage(
  usage: z.infer<typeof wireUsageSchema>,
): ChatUsage | undefined {
  if (!usage) return undefined;

  return {
    promptTokens: usage.prompt_tokens ?? 0,
    completionTokens: usage.completion_tokens ?? 0,
    totalTokens:
      usage.total_tokens ??
      (usage.prompt_tokens ?? 0) + (usage.completion_tokens ?? 0),
  };
}

function mapToolCalls(
  calls:
    | Array<{
        id: string;
        function: { name: string; arguments: string };
      }>
    | undefined,
): ToolCall[] {
  return (calls ?? []).map((call) => ({
    id: call.id,
    name: call.function.name,
    arguments: call.function.arguments,
  }));
}

function isAbortLike(error: unknown): boolean {
  return (
    error instanceof DOMException &&
    (error.name === 'AbortError' || error.name === 'TimeoutError')
  );
}

async function readErrorSnippet(
  response: Response,
): Promise<string | undefined> {
  try {
    const text = await response.text();
    return text.replace(/\s+/g, ' ').trim().slice(0, 400) || undefined;
  } catch {
    return undefined;
  }
}

function parseRetryAfter(header: string | null): number | null {
  if (!header) return null;

  const seconds = Number(header);
  if (Number.isFinite(seconds) && seconds >= 0) {
    return Math.min(seconds * 1000, 10_000);
  }

  const date = Date.parse(header);
  if (Number.isNaN(date)) return null;

  return Math.min(Math.max(date - Date.now(), 0), 10_000);
}

/**
 * Parses an SSE response body into `data:` payload strings. Handles chunk
 * boundaries, CRLF, comments, and multi-line data fields.
 */
export async function* parseSseStream(
  stream: ReadableStream<Uint8Array>,
): AsyncGenerator<string> {
  const reader = stream.getReader();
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

        const data = readEventData(rawEvent);
        if (data !== null) yield data;

        boundary = buffer.indexOf('\n\n');
      }
    }

    buffer += decoder.decode();
    const data = readEventData(buffer);
    if (data !== null) yield data;
  } finally {
    reader.releaseLock();
  }
}

function readEventData(rawEvent: string): string | null {
  const dataLines = rawEvent
    .split('\n')
    .filter((line) => line.startsWith('data:'))
    .map((line) => line.slice(5).replace(/^ /, ''));

  return dataLines.length > 0 ? dataLines.join('\n') : null;
}

function toWireMessages(messages: ChatMessage[]) {
  return messages.map((message) => {
    if (message.role === 'tool') {
      return {
        role: 'tool' as const,
        content: message.content,
        tool_call_id: message.toolCallId,
      };
    }

    if (message.role === 'assistant' && message.toolCalls?.length) {
      return {
        role: 'assistant' as const,
        content: message.content || null,
        tool_calls: message.toolCalls.map((call) => ({
          id: call.id,
          type: 'function' as const,
          function: {
            name: call.name,
            arguments: call.arguments,
          },
        })),
      };
    }

    return { role: message.role, content: message.content };
  });
}

/**
 * A small fetch-based adapter for OpenAI-compatible Chat Completions APIs.
 * It intentionally supports one wire protocol instead of bundling SDKs for
 * every vendor. See `docs/configuration.md`.
 */
export function createOpenAICompatibleProvider(
  config: OpenAICompatibleConfig,
  dependencies: OpenAICompatibleDependencies = {},
): ChatProvider {
  const fetchImpl = dependencies.fetch ?? fetch;
  const sleep =
    dependencies.sleep ??
    ((ms: number) =>
      new Promise<void>((resolve) => {
        setTimeout(resolve, ms);
      }));

  const endpoint = `${config.baseUrl.replace(/\/+$/, '')}/chat/completions`;

  function buildBody(request: ChatRequest, stream: boolean) {
    return {
      model: config.model,
      messages: toWireMessages(request.messages),
      temperature: request.temperature ?? config.temperature,
      max_tokens: request.maxOutputTokens ?? config.maxOutputTokens,
      stream,
      ...(request.tools?.length
        ? {
            tools: request.tools.map((tool) => ({
              type: 'function' as const,
              function: {
                name: tool.name,
                description: tool.description,
                parameters: tool.parameters,
              },
            })),
          }
        : {}),
      ...(request.responseFormat === 'json'
        ? { response_format: { type: 'json_object' as const } }
        : {}),
    };
  }

  async function send(request: ChatRequest, stream: boolean) {
    const body = JSON.stringify(buildBody(request, stream));

    for (let attempt = 0; attempt <= config.maxRetries; attempt += 1) {
      const timeoutSignal = AbortSignal.timeout(config.timeoutMs);
      const signal = request.signal
        ? AbortSignal.any([request.signal, timeoutSignal])
        : timeoutSignal;

      try {
        const response = await fetchImpl(endpoint, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${config.apiKey}`,
          },
          body,
          signal,
        });

        if (response.ok) return response;

        const retryable =
          response.status === 408 ||
          response.status === 429 ||
          response.status >= 500;
        const providerMessage = await readErrorSnippet(response);

        if (!retryable || attempt === config.maxRetries) {
          throw new AiProviderError(
            `The AI provider returned HTTP ${response.status}.`,
            {
              status: response.status,
              retryable,
              providerMessage,
            },
          );
        }

        await sleep(
          parseRetryAfter(response.headers.get('retry-after')) ??
            Math.min(250 * 2 ** attempt, 4_000),
        );
      } catch (error) {
        if (error instanceof AiProviderError) throw error;
        if (request.signal?.aborted) throw new AiAbortError();
        if (isAbortLike(error)) throw new AiTimeoutError(config.timeoutMs);

        if (attempt === config.maxRetries) {
          throw new AiProviderError('Could not reach the AI provider.', {
            retryable: true,
            cause: error,
          });
        }

        await sleep(Math.min(250 * 2 ** attempt, 4_000));
      }
    }

    throw new AiProviderError('Could not reach the AI provider.');
  }

  return {
    id: 'openai-compatible',
    model: config.model,

    async complete(request: ChatRequest): Promise<ChatResult> {
      const response = await send(request, false);

      let json: unknown;
      try {
        json = await response.json();
      } catch {
        throw new AiInvalidResponseError(
          'The AI provider returned a non-JSON response.',
        );
      }

      const parsed = wireCompletionSchema.safeParse(json);
      if (!parsed.success) {
        throw new AiInvalidResponseError(
          'The AI provider returned an unexpected response shape.',
        );
      }

      if (parsed.data.error) {
        throw new AiProviderError('The AI provider returned an error.', {
          providerMessage: parsed.data.error.message,
        });
      }

      const choice = parsed.data.choices[0];

      return {
        text: choice.message.content ?? '',
        toolCalls: mapToolCalls(choice.message.tool_calls),
        usage: mapUsage(parsed.data.usage),
        model: parsed.data.model ?? config.model,
        finishReason: choice.finish_reason ?? undefined,
      };
    },

    async *stream(
      request: ChatRequest,
    ): AsyncGenerator<ChatStreamEvent, ChatResult> {
      const response = await send(request, true);

      if (!response.body) {
        throw new AiInvalidResponseError(
          'The AI provider returned an empty stream.',
        );
      }

      let text = '';
      let model = config.model;
      let finishReason: string | undefined;
      let usage: ChatUsage | undefined;
      const toolCalls = new Map<
        number,
        { id: string; name: string; arguments: string }
      >();

      for await (const data of parseSseStream(response.body)) {
        if (data === '[DONE]') break;

        let json: unknown;
        try {
          json = JSON.parse(data);
        } catch {
          throw new AiInvalidResponseError(
            'The AI provider streamed invalid JSON.',
          );
        }

        const parsed = wireStreamChunkSchema.safeParse(json);
        if (!parsed.success) {
          throw new AiInvalidResponseError(
            'The AI provider streamed an unexpected chunk shape.',
          );
        }

        if (parsed.data.error) {
          throw new AiProviderError('The AI provider streamed an error.', {
            providerMessage: parsed.data.error.message,
          });
        }

        if (parsed.data.model) model = parsed.data.model;
        if (parsed.data.usage) usage = mapUsage(parsed.data.usage);

        for (const choice of parsed.data.choices ?? []) {
          if (choice.finish_reason) finishReason = choice.finish_reason;

          const delta = choice.delta;
          if (!delta) continue;

          if (delta.content) {
            text += delta.content;
            yield { type: 'text-delta', text: delta.content };
          }

          for (const call of delta.tool_calls ?? []) {
            const current = toolCalls.get(call.index) ?? {
              id: '',
              name: '',
              arguments: '',
            };

            if (call.id) current.id = call.id;
            if (call.function?.name) current.name += call.function.name;
            if (call.function?.arguments) {
              current.arguments += call.function.arguments;
            }

            toolCalls.set(call.index, current);
            yield {
              type: 'tool-call-delta',
              index: call.index,
              id: call.id,
              name: call.function?.name,
              argumentsDelta: call.function?.arguments,
            };
          }
        }
      }

      return {
        text,
        toolCalls: [...toolCalls.entries()]
          .sort(([a], [b]) => a - b)
          .map(([index, call]) => ({
            id: call.id || `tool_call_${index}`,
            name: call.name,
            arguments: call.arguments || '{}',
          })),
        usage,
        model,
        finishReason,
      };
    },
  };
}
