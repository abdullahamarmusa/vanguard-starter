import { z } from 'zod';

export const playgroundConnectSchema = z.object({
  baseUrl: z
    .string()
    .trim()
    .url('API Base URL must be a valid URL (e.g. https://api.openai.com/v1).')
    .max(512, 'API Base URL is too long.'),
  apiKey: z
    .string()
    .trim()
    .min(1, 'API key is required.')
    .max(512, 'API key is too long.'),
  model: z
    .string()
    .trim()
    .min(1, 'Model ID is required.')
    .max(128, 'Model ID is too long.')
    // Reject obvious injection attempts in the model field
    .regex(/^[\w./:@-]+$/, 'Model ID contains invalid characters.'),
});

export type PlaygroundConnectInput = z.infer<typeof playgroundConnectSchema>;

export const playgroundSessionTokenSchema = z
  .string()
  .regex(/^[0-9a-f]{64}$/, 'Invalid session token.');

export const promptInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Give the prompt a title.')
    .max(120, 'Keep the title under 120 characters.'),
  body: z
    .string()
    .trim()
    .min(1, 'Add the prompt text.')
    .max(8_000, 'Keep the prompt under 8,000 characters.'),
});

export type PromptInput = z.infer<typeof promptInputSchema>;

export const promptIdSchema = z.uuid('Missing or invalid prompt id.');

export const chatRequestSchema = z
  .object({
    messages: z
      .array(
        z.object({
          role: z.enum(['user', 'assistant']),
          content: z
            .string()
            .trim()
            .min(1, 'Messages cannot be empty.')
            .max(6_000, 'Keep each message under 6,000 characters.'),
        }),
      )
      .min(1, 'Send at least one message.')
      .max(30, 'Keep the conversation under 30 messages.'),
  })
  .refine(
    (value) =>
      value.messages.reduce(
        (total, message) => total + message.content.length,
        0,
      ) <= 30_000,
    'The conversation is too long. Start a new chat or shorten your messages.',
  );

export type ChatRequestInput = z.infer<typeof chatRequestSchema>;
