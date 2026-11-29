export type AiErrorCode =
  | 'ai_configuration'
  | 'ai_provider'
  | 'ai_timeout'
  | 'ai_aborted'
  | 'ai_invalid_response';

export class AiError extends Error {
  readonly code: AiErrorCode;

  constructor(code: AiErrorCode, message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'AiError';
    this.code = code;
  }
}

export class AiConfigurationError extends AiError {
  constructor(message: string) {
    super('ai_configuration', message);
    this.name = 'AiConfigurationError';
  }
}

export class AiProviderError extends AiError {
  readonly status?: number;
  readonly retryable: boolean;
  /** Provider-supplied text, kept server-side for diagnostics only. */
  readonly providerMessage?: string;

  constructor(
    message: string,
    options: {
      status?: number;
      retryable?: boolean;
      providerMessage?: string;
      cause?: unknown;
    } = {},
  ) {
    super('ai_provider', message, { cause: options.cause });
    this.name = 'AiProviderError';
    this.status = options.status;
    this.retryable = options.retryable ?? false;
    this.providerMessage = options.providerMessage;
  }
}

export class AiTimeoutError extends AiError {
  readonly timeoutMs: number;

  constructor(timeoutMs: number) {
    super('ai_timeout', `The AI request timed out after ${timeoutMs}ms.`);
    this.name = 'AiTimeoutError';
    this.timeoutMs = timeoutMs;
  }
}

export class AiAbortError extends AiError {
  constructor() {
    super('ai_aborted', 'The AI request was cancelled.');
    this.name = 'AiAbortError';
  }
}

export class AiInvalidResponseError extends AiError {
  constructor(message: string, options?: ErrorOptions) {
    super('ai_invalid_response', message, options);
    this.name = 'AiInvalidResponseError';
  }
}

/**
 * A deliberately small, safe message for API responses and UI. Provider
 * response bodies and credentials are never included.
 */
export function toPublicAiError(error: unknown): {
  code: AiErrorCode | 'ai_unknown';
  message: string;
} {
  if (error instanceof AiProviderError) {
    return {
      code: error.code,
      message:
        error.status === 401 || error.status === 403
          ? 'The AI provider rejected the configured credentials.'
          : `The AI provider returned an error${error.status ? ` (${error.status})` : ''}.`,
    };
  }

  if (error instanceof AiTimeoutError) {
    return { code: error.code, message: 'The AI request timed out.' };
  }

  if (error instanceof AiAbortError) {
    return { code: error.code, message: 'The AI request was cancelled.' };
  }

  if (error instanceof AiError) {
    return { code: error.code, message: error.message };
  }

  return {
    code: 'ai_unknown',
    message: 'The AI request failed unexpectedly.',
  };
}
