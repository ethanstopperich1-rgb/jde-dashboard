// ============================================================
// Claude Agent Orchestrator — Main Agent Loop
// ============================================================

import Anthropic from "@anthropic-ai/sdk";
import { ORCHESTRATOR_SYSTEM_PROMPT } from "./system-prompt";
import { ORCHESTRATOR_TOOLS } from "./tools";
import { executeToolCall } from "./tool-handlers";
import { MAX_TOOL_CALLS } from "../constants";

let anthropicClient: Anthropic | null = null;

function getClient(): Anthropic {
  if (anthropicClient) return anthropicClient;
  anthropicClient = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });
  return anthropicClient;
}

export interface OrchestratorResult {
  response: string;
  toolCallsExecuted: { tool: string; result: string }[];
  error?: string;
}

/**
 * Run the Claude Agent orchestrator with a task description and context.
 *
 * The agent will use tool calling to execute the necessary actions,
 * looping until it's done or hits the max tool call limit.
 */
export async function runOrchestrator(
  task: string,
  context?: Record<string, unknown>
): Promise<OrchestratorResult> {
  const client = getClient();
  const toolCallsExecuted: { tool: string; result: string }[] = [];

  // Build initial messages
  const contextStr = context ? `\n\nContext:\n${JSON.stringify(context, null, 2)}` : "";
  const messages: Anthropic.MessageParam[] = [
    {
      role: "user",
      content: `${task}${contextStr}`,
    },
  ];

  let totalToolCalls = 0;

  try {
    // Initial API call
    let response = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 4096,
      system: ORCHESTRATOR_SYSTEM_PROMPT,
      tools: ORCHESTRATOR_TOOLS,
      messages,
    });

    // Agent loop — keep going while there are tool calls
    while (response.stop_reason === "tool_use" && totalToolCalls < MAX_TOOL_CALLS) {
      // Collect all tool use blocks
      const toolUseBlocks = response.content.filter(
        (block): block is Anthropic.ToolUseBlock => block.type === "tool_use"
      );

      if (toolUseBlocks.length === 0) break;

      // Add assistant response to messages
      messages.push({ role: "assistant", content: response.content });

      // Execute each tool call and collect results
      const toolResults: Anthropic.ToolResultBlockParam[] = [];

      for (const toolUse of toolUseBlocks) {
        totalToolCalls++;
        console.log(`[Orchestrator] Tool call #${totalToolCalls}: ${toolUse.name}`);

        const result = await executeToolCall(
          toolUse.name,
          toolUse.input as Record<string, unknown>
        );

        toolCallsExecuted.push({ tool: toolUse.name, result });
        toolResults.push({
          type: "tool_result",
          tool_use_id: toolUse.id,
          content: result,
        });
      }

      // Add tool results to messages
      messages.push({ role: "user", content: toolResults });

      // Call the API again
      response = await client.messages.create({
        model: "claude-sonnet-4-20250514",
        max_tokens: 4096,
        system: ORCHESTRATOR_SYSTEM_PROMPT,
        tools: ORCHESTRATOR_TOOLS,
        messages,
      });
    }

    // Extract final text response
    const textBlocks = response.content.filter(
      (block): block is Anthropic.TextBlock => block.type === "text"
    );
    const finalResponse = textBlocks.map((b) => b.text).join("\n");

    if (totalToolCalls >= MAX_TOOL_CALLS) {
      console.warn(`[Orchestrator] Hit max tool call limit (${MAX_TOOL_CALLS})`);
    }

    return {
      response: finalResponse || "Workflow completed successfully.",
      toolCallsExecuted,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error("[Orchestrator] Error:", errorMessage);
    return {
      response: "",
      toolCallsExecuted,
      error: errorMessage,
    };
  }
}
