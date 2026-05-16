import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

const MODEL = process.env.ANTHROPIC_MODEL ?? "claude-haiku-4-5-20251001";
let client: Anthropic | null = null;

function getClient() {
  client ??= new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return client;
}

export function currentAiMode() {
  return process.env.ANTHROPIC_API_KEY ? "live" : "demo";
}

export async function callStructured<TSchema extends z.ZodType>(
  schema: TSchema,
  prompt: string,
  fallback: z.infer<TSchema>,
  options: { maxTokens?: number; seamName?: string } = {}
): Promise<z.infer<TSchema>> {
  const parsedFallback = schema.parse(fallback);
  if (!process.env.ANTHROPIC_API_KEY) {
    console.warn(`[ai:${options.seamName ?? "structured"}] ANTHROPIC_API_KEY missing; using deterministic fallback.`);
    return parsedFallback;
  }

  try {
    const anthropic = getClient();
    const message = await anthropic.messages.parse({
      model: MODEL,
      max_tokens: options.maxTokens ?? 1200,
      messages: [{ role: "user", content: prompt }],
      output_config: {
        format: zodOutputFormat(schema)
      }
    } as never);

    const parsed = (message as { parsed_output?: unknown }).parsed_output;
    if (!parsed) {
      throw new Error("Claude response did not include parsed_output.");
    }
    return schema.parse(parsed);
  } catch (error) {
    console.warn(`[ai:${options.seamName ?? "structured"}] Claude call failed; using deterministic fallback.`, error);
    return parsedFallback;
  }
}
