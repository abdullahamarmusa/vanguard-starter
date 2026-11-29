/**
 * Provider-neutral types for the AI layer.
 *
 * Nothing in this file imports a vendor SDK. A provider adapter translates
 * these types into whatever wire format the upstream API expects.
 */

export type ChatRole = 'system' | 'user' | 'assistant' | 'tool';

export interface ToolCall {
  id: string;
  name: string;
  /** Raw JSON string exactly as returned by the provider. */
  arguments: string;
}

export interface ChatMessage {
  role: ChatRole;
  content: string;
  /** Set when `role` is `tool`: the id of the tool call being answered. */
  toolCallId?: string;
  /** Set when `role` is `assistant`: tool calls requested by the model. */
  toolCalls?: ToolCall[];
}

export interface ChatUsage {
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
}

/** JSON Schema description of a tool, in the shape providers expect. */
export interface ProviderTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export type ResponseFormat = 'text' | 'json';

export interface ChatRequest {
  messages: ChatMessage[];
  temperature?: number;
  maxOutputTokens?: number;
  tools?: ProviderTool[];
  responseFormat?: ResponseFormat;
  signal?: AbortSignal;
}

export interface ChatResult {
  text: string;
  toolCalls: ToolCall[];
  usage?: ChatUsage;
  model: string;
  finishReason?: string;
}

export type ChatStreamEvent =
  | { type: 'text-delta'; text: string }
  | {
      type: 'tool-call-delta';
      index: number;
      id?: string;
      name?: string;
      argumentsDelta?: string;
    };

export interface ChatProvider {
  readonly id: string;
  readonly model: string;
  complete(request: ChatRequest): Promise<ChatResult>;
  /**
   * Streams text deltas and resolves with the complete result, including
   * assembled tool calls and usage metadata when the provider supplies it.
   */
  stream(request: ChatRequest): AsyncGenerator<ChatStreamEvent, ChatResult>;
}
