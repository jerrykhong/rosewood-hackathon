import { nowIso } from "@/lib/server/time";

export interface ClaudeAgentResult {
  mode: "live-agent-sdk" | "demo-agent-sdk";
  agentName: string;
  summary: string;
  durationMs: number;
  output: Record<string, unknown>;
  triggeredAt: string;
}

const agentOutputSchema = {
  type: "object",
  additionalProperties: false,
  required: ["summary", "recommendedAction", "boundaryNote", "confidence"],
  properties: {
    summary: { type: "string" },
    recommendedAction: { type: "string" },
    boundaryNote: { type: "string" },
    confidence: { type: "number" }
  }
};

export async function runClaudeAgent(agentName: string, task: string): Promise<ClaudeAgentResult> {
  const started = Date.now();
  const triggeredAt = nowIso();

  if (!process.env.ANTHROPIC_API_KEY || process.env.CLAUDE_AGENT_SDK_LIVE === "0") {
    return {
      mode: "demo-agent-sdk",
      agentName,
      summary: `${agentName} produced a fast deterministic recommendation for the judging path.`,
      durationMs: 38 + agentName.length,
      triggeredAt,
      output: {
        summary: task,
        recommendedAction: "Route the result into role cards, Discretion Check, and one-click dispatch.",
        boundaryNote: "Use only guest-shared, staff-observed, operational, or approved preference sources.",
        confidence: 0.91
      }
    };
  }

  try {
    const { query } = await import("@anthropic-ai/claude-agent-sdk");
    const messages = query({
      prompt: task,
      options: {
        maxTurns: 1,
        maxBudgetUsd: 0.02,
        model: process.env.CLAUDE_AGENT_MODEL ?? "haiku",
        permissionMode: "default",
        tools: [],
        outputFormat: { type: "json_schema", schema: agentOutputSchema },
        env: {
          ...process.env,
          CLAUDE_AGENT_SDK_CLIENT_APP: "unreasonable-continuity"
        },
        systemPrompt:
          "You are a luxury hospitality operations agent. Return concise JSON only. Use professional hotel language."
      }
    });

    let text = "";
    for await (const message of messages) {
      if (message.type === "assistant") {
        for (const block of message.message.content) {
          if (block.type === "text") {
            text += block.text;
          }
        }
      }
    }

    const parsed = parseAgentJson(text);
    return {
      mode: "live-agent-sdk",
      agentName,
      summary: typeof parsed.summary === "string" ? parsed.summary : `${agentName} completed.`,
      durationMs: Date.now() - started,
      triggeredAt,
      output: parsed
    };
  } catch (error) {
    return {
      mode: "demo-agent-sdk",
      agentName,
      summary: `${agentName} fell back to deterministic demo output after Agent SDK error.`,
      durationMs: Date.now() - started,
      triggeredAt,
      output: {
        summary: error instanceof Error ? error.message : "Agent SDK unavailable",
        recommendedAction: "Continue with deterministic local intelligence.",
        boundaryNote: "The demo remains fast and safe when the live agent is unavailable.",
        confidence: 0.72
      }
    };
  }
}

function parseAgentJson(text: string): Record<string, unknown> {
  const trimmed = text.trim();
  if (!trimmed) {
    return {};
  }

  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < start) {
    return { summary: trimmed };
  }

  try {
    return JSON.parse(trimmed.slice(start, end + 1)) as Record<string, unknown>;
  } catch {
    return { summary: trimmed };
  }
}
