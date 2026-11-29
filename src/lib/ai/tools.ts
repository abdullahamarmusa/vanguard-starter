import { z } from 'zod';
import type { ProviderTool } from './types';

const TOOL_NAME_PATTERN = /^[a-zA-Z0-9_-]{1,64}$/;

export interface ToolContext {
  signal?: AbortSignal;
}

export interface AgentTool {
  name: string;
  description: string;
  inputSchema: z.ZodType;
  /** JSON Schema sent to the model. */
  parameters: Record<string, unknown>;
  /**
   * Side-effect tools are denied unless the caller supplies an explicit
   * approval callback to `runAgent`.
   */
  sideEffect: boolean;
  execute(input: unknown, context: ToolContext): Promise<unknown>;
}

/**
 * Defines a tool with a typed, validated input.
 *
 * Validation happens in the registry before `execute` is called, so the cast
 * below is safe: untrusted model output never reaches the handler directly.
 */
export function defineTool<TSchema extends z.ZodType>(config: {
  name: string;
  description: string;
  inputSchema: TSchema;
  sideEffect?: boolean;
  execute: (
    input: z.output<TSchema>,
    context: ToolContext,
  ) => Promise<unknown> | unknown;
}): AgentTool {
  if (!TOOL_NAME_PATTERN.test(config.name)) {
    throw new Error(
      `Invalid tool name "${config.name}". Use 1-64 letters, digits, underscores, or hyphens.`,
    );
  }

  const jsonSchema = z.toJSONSchema(config.inputSchema) as Record<
    string,
    unknown
  >;
  delete jsonSchema.$schema;

  return {
    name: config.name,
    description: config.description,
    inputSchema: config.inputSchema,
    parameters: jsonSchema,
    sideEffect: config.sideEffect ?? false,
    execute: (input, context) =>
      Promise.resolve(config.execute(input as z.output<TSchema>, context)),
  };
}

export class ToolRegistry {
  private readonly tools = new Map<string, AgentTool>();

  register(tool: AgentTool): this {
    if (this.tools.has(tool.name)) {
      throw new Error(`A tool named "${tool.name}" is already registered.`);
    }

    this.tools.set(tool.name, tool);
    return this;
  }

  get(name: string): AgentTool | undefined {
    return this.tools.get(name);
  }

  list(): AgentTool[] {
    return [...this.tools.values()];
  }

  toProviderTools(): ProviderTool[] {
    return this.list().map((tool) => ({
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    }));
  }
}

/**
 * A safe, side-effect-free example tool. Register it when you want to test an
 * agent loop before connecting real data sources.
 */
export const getCurrentTimeTool = defineTool({
  name: 'get_current_time',
  description:
    'Return the current UTC date and time in ISO 8601 format. Use this when the user asks for the current time.',
  inputSchema: z.object({}),
  execute: () => ({ iso: new Date().toISOString() }),
});

export function createDefaultToolRegistry(): ToolRegistry {
  return new ToolRegistry().register(getCurrentTimeTool);
}
