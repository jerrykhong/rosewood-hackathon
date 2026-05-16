import { z } from "zod";
import type { LivingProfileAttributes, StayEvent } from "@/lib/shared/types";
import { callStructured } from "@/lib/server/ai/client";

export const AttributeInferenceSchema = z.object({
  incomeTier: z.enum(["high", "ultra"]),
  lifeStage: z.enum(["young_professional", "established", "elder_affluent"]),
  travelParty: z.enum(["solo", "couple", "family", "group"]),
  tripMotivation: z.enum(["relaxation_wellness", "culture_exploration", "status_scene", "adventure_nature"]),
  homeBase: z.enum(["major_metro", "secondary_city", "international_nonwestern"]),
  tripPace: z.enum(["slow_immersive", "fast_curated"]),
  sourceEventIds: z.array(z.string()),
  rejectedInferences: z.array(z.string())
});

export type AttributeInferenceResult = z.infer<typeof AttributeInferenceSchema>;

export async function inferAttributes(events: StayEvent[]) {
  return callStructured(
    AttributeInferenceSchema,
    [
      "Infer only the six allowed Living Profile segmentation attributes from consent-filtered stay events.",
      "Reject protected, intimate, health, relationship, or country-of-origin inferences.",
      JSON.stringify(events, null, 2)
    ].join("\n\n"),
    fallbackAttributeInference(),
    { seamName: "inferAttributes" }
  );
}

export function fallbackAttributeInference(): AttributeInferenceResult & LivingProfileAttributes {
  return {
    incomeTier: "ultra",
    lifeStage: "young_professional",
    travelParty: "solo",
    tripMotivation: "culture_exploration",
    homeBase: "international_nonwestern",
    tripPace: "fast_curated",
    sourceEventIds: ["event_prearrival_booking", "event_darkside_guest_comment", "event_cross_property_london_booking"],
    rejectedInferences: ["relationship status", "health or sleep pattern", "late-night routine", "country-of-origin inference"]
  };
}
