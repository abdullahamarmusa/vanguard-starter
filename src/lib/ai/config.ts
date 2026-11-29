import 'server-only';
import { z } from 'zod';
import { AiConfigurationError } from './errors';

const optionalNumber = <T extends z.ZodTypeAny>(schema: T) =>
  z.preprocess(
    (value) => (value === '' || value === undefined ? undefined : value),
    schema,
  );

const aiEnvSchema = z.object({
  AI_PROVIDER: z.literal('openai-compatible').default('openai-compatible'),
  AI_BASE_URL: z
    .string()
    .trim()
    .url('AI_BASE_URL must be a valid URL.')
    .default('https://api.openai.com/v1'),
  AI_API_KEY: z.string().trim().min(1).optional(),
  AI_MODEL: z.string().trim().min(1).optional(),
  AI_TEMPERATURE: optionalNumber(z.coerce.number().min(0).max(2)).default(0.7),
  AI_MAX_OUTPUT_TOKENS: optionalNumber(
    z.coerce.number().int().min(1).max(100_000),
  ).default(1024),
  AI_TIMEOUT_MS: optionalNumber(
    z.coerce.number().int().min(1_000).max(300_000),
  ).default(60_000),
  AI_MAX_RETRIES: optionalNumber(z.coerce.number().int().min(0).max(5)).default(
    2,
  ),
});

export interface AiConfig {
  provider: 'openai-compatible';
  baseUrl: string;
  apiKey: string;
  model: string;
  temperature: number;
  maxOutputTokens: number;
  timeoutMs: number;
  maxRetries: number;
}

export interface AiConfigSummary {
  configured: boolean;
  provider: string;
  model: string | null;
  issue: 'missing_credentials' | 'invalid_configuration' | null;
}

/**
 * Reads AI settings from the server environment.
 *
 * Returns `null` when the provider is not configured, which keeps the rest of
 * the starter usable without any AI credentials. Invalid values throw a
 * configuration error instead of being silently ignored.
 */
export function readAiConfig(
  env: NodeJS.ProcessEnv = process.env,
): AiConfig | null {
  const parsed = aiEnvSchema.safeParse(env);

  if (!parsed.success) {
    throw new AiConfigurationError(
      `Invalid AI configuration: ${parsed.error.issues
        .map((issue) => `${issue.path.join('.')} ${issue.message}`)
        .join('; ')}`,
    );
  }

  const values = parsed.data;

  if (!values.AI_API_KEY || !values.AI_MODEL) {
    return null;
  }

  return {
    provider: values.AI_PROVIDER,
    baseUrl: values.AI_BASE_URL.replace(/\/+$/, ''),
    apiKey: values.AI_API_KEY,
    model: values.AI_MODEL,
    temperature: values.AI_TEMPERATURE,
    maxOutputTokens: values.AI_MAX_OUTPUT_TOKENS,
    timeoutMs: values.AI_TIMEOUT_MS,
    maxRetries: values.AI_MAX_RETRIES,
  };
}

export function getAiConfig(): AiConfig {
  const config = readAiConfig();

  if (!config) {
    throw new AiConfigurationError(
      'AI is not configured. Set AI_API_KEY and AI_MODEL in your server environment.',
    );
  }

  return config;
}

/** Safe, non-secret configuration for rendering in the UI. */
export function getAiConfigSummary(): AiConfigSummary {
  try {
    const config = readAiConfig();

    if (!config) {
      return {
        configured: false,
        provider: 'OpenAI-compatible',
        model: null,
        issue: 'missing_credentials',
      };
    }

    return {
      configured: true,
      provider: 'OpenAI-compatible',
      model: config.model,
      issue: null,
    };
  } catch {
    return {
      configured: false,
      provider: 'OpenAI-compatible',
      model: null,
      issue: 'invalid_configuration',
    };
  }
}
