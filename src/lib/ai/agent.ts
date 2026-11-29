import type { ChatMessage, ChatProvider, ChatUsage, ToolCall } from './types';
import type { AgentTool, ToolRegistry } from './tools';

export type AgentStatus = 'completed' | 'max_steps' | 'tool_call_limit';

export type AgentEvent =
  | { type: 'step'; step: number }
  | { type: 'tool-call'; id: string; name: string }
  | { type: 'tool-result'; id: string; name: string; ok: boolean }
  | {
      type: 'tool-denied';
      id: string;
      name: string;
      reason: 'approval_required' | 'approval_denied';
    }
  | { type: 'tool-error'; id: string; name: string; message: string };

export interface AgentRunResult {
  status: AgentStatus;
  text: string;
  messages: ChatMessage[];
  steps: number;
  toolCallsExecuted: number;
  usage: ChatUsage;
}

export interface RunAgentOptions {
  provider: ChatProvider;
  registry: ToolRegistry;
  messages: ChatMessage[];
  system?: string;
  /** Maximum provider calls. Defaults to 4. */
  maxSteps?: number;
  /** Maximum tool executions across the whole run. Defaults to 8. */
  maxToolCalls?: number;
  /**
   * Required for tools marked `sideEffect: true`. Without it, those tools are
   * denied and the model receives a tool result explaining why.
   */
  approveToolCall?: (
    call: ToolCall,
    tool: AgentTool,
  ) => boolean | Promise<boolean>;
  onEvent?: (event: AgentEvent) => void;
  signal?: AbortSignal;
}

const MAX_TOOL_RESULT_LENGTH = 8_000;
const ZERO_USAGE: ChatUsage = {
  promptTokens: 0,
  completionTokens: 0,
  totalTokens: 0,
};

function addUsage(total: ChatUsage, next?: ChatUsage): ChatUsage {
  if (!next) return total;

  return {
    promptTokens: total.promptTokens + next.promptTokens,
    completionTokens: total.completionTokens + next.completionTokens,
    totalTokens: total.totalTokens + next.totalTokens,
  };
}

function serializeToolResult(value: unknown): string {
  let text: string;

  try {
    text =
      typeof value === 'string' ? value : (JSON.stringify(value) ?? 'null');
  } catch {
    text = String(value);
  }

  return text.length > MAX_TOOL_RESULT_LENGTH
    ? `${text.slice(0, MAX_TOOL_RESULT_LENGTH)}…`
    : text;
}

function validationMessage(error: {
  issues: Array<{ path: PropertyKey[]; message: string }>;
}): string {
  return error.issues
    .map((issue) => {
      const path = issue.path.map(String).join('.') || '(root)';
      return `${path}: ${issue.message}`;
    })
    .join('; ')
    .slice(0, 500);
}

/**
 * Runs a bounded tool-calling loop.
 *
 * This is intentionally not a durable agent runtime: it has no queue, no
 * scheduler, no retry of completed side effects, and no persistence. Execution
 * stops at `maxSteps`/`maxToolCalls`, tool inputs are validated, and tools with
 * external side effects require explicit approval.
 */
export async function runAgent(
  options: RunAgentOptions,
): Promise<AgentRunResult> {
  const maxSteps = Math.max(1, options.maxSteps ?? 4);
  const maxToolCalls = Math.max(0, options.maxToolCalls ?? 8);
  const messages: ChatMessage[] = [...options.messages];

  if (options.system) {
    messages.unshift({ role: 'system', content: options.system });
  }

  let usage = ZERO_USAGE;
  let steps = 0;
  let toolCallsExecuted = 0;
  let lastText = '';

  while (steps < maxSteps) {
    steps += 1;
    options.onEvent?.({ type: 'step', step: steps });

    const result = await options.provider.complete({
      messages,
      tools: options.registry.toProviderTools(),
      signal: options.signal,
    });

    usage = addUsage(usage, result.usage);
    lastText = result.text;

    messages.push({
      role: 'assistant',
      content: result.text,
      ...(result.toolCalls.length > 0 ? { toolCalls: result.toolCalls } : {}),
    });

    if (result.toolCalls.length === 0) {
      return {
        status: 'completed',
        text: result.text,
        messages,
        steps,
        toolCallsExecuted,
        usage,
      };
    }

    for (const call of result.toolCalls) {
      if (toolCallsExecuted >= maxToolCalls) {
        return {
          status: 'tool_call_limit',
          text: lastText,
          messages,
          steps,
          toolCallsExecuted,
          usage,
        };
      }

      toolCallsExecuted += 1;
      options.onEvent?.({ type: 'tool-call', id: call.id, name: call.name });

      const tool = options.registry.get(call.name);

      if (!tool) {
        const message = `Tool "${call.name}" is not registered.`;
        options.onEvent?.({
          type: 'tool-error',
          id: call.id,
          name: call.name,
          message,
        });
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          content: message,
        });
        continue;
      }

      if (tool.sideEffect) {
        const approved = options.approveToolCall
          ? await options.approveToolCall(call, tool)
          : false;

        if (!approved) {
          const reason = options.approveToolCall
            ? 'approval_denied'
            : 'approval_required';
          options.onEvent?.({
            type: 'tool-denied',
            id: call.id,
            name: call.name,
            reason,
          });
          messages.push({
            role: 'tool',
            toolCallId: call.id,
            content: `Tool "${call.name}" was not executed: ${
              reason === 'approval_required'
                ? 'this tool has external side effects and requires explicit approval.'
                : 'the approval request was declined.'
            }`,
          });
          continue;
        }
      }

      let input: unknown;
      try {
        input = JSON.parse(call.arguments || '{}');
      } catch {
        const message = `Tool "${call.name}" received invalid JSON arguments.`;
        options.onEvent?.({
          type: 'tool-error',
          id: call.id,
          name: call.name,
          message,
        });
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          content: message,
        });
        continue;
      }

      const parsed = tool.inputSchema.safeParse(input);
      if (!parsed.success) {
        const message = `Invalid input for tool "${call.name}": ${validationMessage(parsed.error)}`;
        options.onEvent?.({
          type: 'tool-error',
          id: call.id,
          name: call.name,
          message,
        });
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          content: message,
        });
        continue;
      }

      try {
        const value = await tool.execute(parsed.data, {
          signal: options.signal,
        });

        options.onEvent?.({
          type: 'tool-result',
          id: call.id,
          name: call.name,
          ok: true,
        });
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          content: serializeToolResult(value),
        });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : 'Unknown tool error.';
        options.onEvent?.({
          type: 'tool-error',
          id: call.id,
          name: call.name,
          message,
        });
        messages.push({
          role: 'tool',
          toolCallId: call.id,
          content: `Tool "${call.name}" failed: ${message.slice(0, 500)}`,
        });
      }
    }
  }

  return {
    status: 'max_steps',
    text: lastText,
    messages,
    steps,
    toolCallsExecuted,
    usage,
  };
}
