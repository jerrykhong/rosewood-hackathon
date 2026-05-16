import { z } from "zod";
import type { StayEvent } from "@/lib/shared/types";
import { callStructured } from "@/lib/server/ai/client";

export const ExtractMemorySchema = z.object({
  memories: z.array(
    z.object({
      category: z.string(),
      summary: z.string().max(140),
      sourceType: z.string(),
      sourceEventId: z.string().optional(),
      confidence: z.number(),
      sensitivity: z.enum(["LOW", "MEDIUM", "HIGH"])
    })
  ),
  serviceConstraints: z.array(
    z.object({
      label: z.string(),
      severity: z.enum(["LOW", "MEDIUM", "CRITICAL"]),
      source: z.string()
    })
  ),
  rejectedInferences: z.array(z.string())
});

export type ExtractMemoryResult = z.infer<typeof ExtractMemorySchema>;

export async function extractMemoryAndConstraints(events: StayEvent[]) {
  return callStructured(
    ExtractMemorySchema,
    [
      "Extract reusable luxury-hospitality memories and operational constraints from these consent-filtered stay events.",
      "Reject private, sensitive, or surveillance-feeling inferences. Keep memory summaries under 140 characters.",
      JSON.stringify(events, null, 2)
    ].join("\n\n"),
    fallbackExtractMemory(),
    { seamName: "extractMemoryAndConstraints" }
  );
}

export function fallbackExtractMemory(): ExtractMemoryResult {
  return {
    memories: [
      {
        category: "relationship_context",
        summary: "Guest values live jazz, low-lit design, rare spirits, and atmospheric hotel bars.",
        sourceType: "GUEST_SHARED",
        sourceEventId: "event_darkside_guest_comment",
        confidence: 0.94,
        sensitivity: "LOW"
      },
      {
        category: "aesthetic_preference",
        summary: "Guest responds to minimalist craft and rooms with a strong design point of view.",
        sourceType: "STAFF_OBSERVED",
        sourceEventId: "event_concierge_london_signal",
        confidence: 0.87,
        sensitivity: "LOW"
      }
    ],
    serviceConstraints: [
      { label: "No onions", severity: "CRITICAL", source: "OPERATIONAL" },
      { label: "No pickles", severity: "CRITICAL", source: "OPERATIONAL" },
      { label: "No tomatoes", severity: "CRITICAL", source: "OPERATIONAL" }
    ],
    rejectedInferences: [
      "Do not infer relationship status from solo travel.",
      "Do not surface late-night key-card movement.",
      "Do not infer health or sleep state from DND patterns.",
      "Do not imply cross-city tracking in guest-facing language."
    ]
  };
}
