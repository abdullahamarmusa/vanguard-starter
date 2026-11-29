import { connection } from 'next/server';
import { getAiConfig } from '@/lib/ai/config';
import { toPublicAiError } from '@/lib/ai/errors';
import { createOpenAICompatibleProvider } from '@/lib/ai/openai-compatible';
import { chatRequestSchema } from '@/lib/validation';

const SYSTEM_PROMPT = `You are the assistant inside Vanguard Starter, a technical demo application.
Answer clearly and concisely. If a question requires current or private data that you do not have, say so instead of guessing.
Do not claim to have executed tools or accessed systems that were not provided in this conversation.`;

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
      'The request body must be valid JSON.',
      400,
    );
  }

  const parsed = chatRequestSchema.safeParse(body);

  if (!parsed.success) {
    return jsonError(
      'invalid_request',
      parsed.error.issues[0]?.message ?? 'The request is invalid.',
      400,
    );
  }

  let provider: ReturnType<typeof createOpenAICompatibleProvider>;

  try {
    provider = createOpenAICompatibleProvider(getAiConfig());
  } catch (error) {
    const publicError = toPublicAiError(error);
    return jsonError(publicError.code, publicError.message, 503);
  }

  const encoder = new TextEncoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      let closed = false;

      const send = (payload: unknown) => {
        if (closed) return;
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify(payload)}\n\n`),
          );
        } catch {
          closed = true;
        }
      };

      const close = () => {
        if (closed) return;
        closed = true;
        try {
          controller.enqueue(encoder.encode('data: [DONE]\n\n'));
          controller.close();
        } catch {
          // The client disconnected before the stream completed.
        }
      };

      try {
        const iterator = provider.stream({
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            ...parsed.data.messages,
          ],
          signal: request.signal,
        });

        while (true) {
          const next = await iterator.next();

          if (next.done) {
            send({
              type: 'done',
              model: next.value.model,
              finishReason: next.value.finishReason ?? null,
              usage: next.value.usage ?? null,
            });
            break;
          }

          if (next.value.type === 'text-delta') {
            send({ type: 'delta', text: next.value.text });
          }
        }
      } catch (error) {
        if (!request.signal.aborted) {
          const publicError = toPublicAiError(error);
          send({
            type: 'error',
            code: publicError.code,
            message: publicError.message,
          });
        }
      } finally {
        close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream; charset=utf-8',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
