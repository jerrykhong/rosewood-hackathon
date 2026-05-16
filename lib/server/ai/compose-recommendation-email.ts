import { z } from "zod";
import type { Guest, LivingProfile, Property, RecommendedProperty } from "@/lib/shared/types";
import { callStructured } from "@/lib/server/ai/client";

export const RecommendationEmailSchema = z.object({
  subject: z.string(),
  body: z.string(),
  recommendedProperties: z.array(z.string()).min(1).max(2),
  itinerary: z.array(z.string()).min(3).max(5),
  memoryUsed: z.string(),
  privacyNotes: z.string(),
  riskFlags: z.array(z.string())
});

export type RecommendationEmailResult = z.infer<typeof RecommendationEmailSchema>;

export async function composeRecommendationEmail(input: {
  guest: Guest;
  livingProfile?: LivingProfile;
  recommendations: RecommendedProperty[];
  properties: Property[];
}) {
  return callStructured(
    RecommendationEmailSchema,
    [
      "Compose a restrained Rosewood concierge email for a future 3-6 month recommendation.",
      "Recommend 1-2 Rosewood properties and include a 3-5 day sample itinerary.",
      "Do not mention buckets, internal scores, sensitive events, or tracking.",
      JSON.stringify(input, null, 2)
    ].join("\n\n"),
    fallbackRecommendationEmail(),
    { seamName: "composeRecommendationEmail", maxTokens: 1800 }
  );
}

export function fallbackRecommendationEmail(): RecommendationEmailResult {
  return {
    subject: "A London stay shaped around jazz, design, and a little discovery",
    body:
      "Dear Ms. Marquez, if London is on your calendar this season, Rosewood London can shape a few evenings around the live music and considered design you told our Hong Kong team you enjoyed at DarkSide. We would be pleased to arrange Scarfes Bar and a short cultural itinerary at your pace.",
    recommendedProperties: ["Rosewood London", "Hotel de Crillon, A Rosewood Hotel"],
    itinerary: [
      "Day 1: Arrive at Rosewood London, settle in, and keep the evening open for a relaxed Scarfes Bar reservation.",
      "Day 2: Private design-gallery route, followed by a low-key cocktail table timed to live jazz.",
      "Day 3: Optional Paris extension planning through Hotel de Crillon for art, fashion, and craft access."
    ],
    memoryUsed: "Guest-shared DarkSide affinity for live jazz, low-lit design, and rare spirits.",
    privacyNotes: "Uses guest-shared and cross-property consented signals only; no sensitive movement or sensor data.",
    riskFlags: ["Keep optional; do not imply the hotel tracked behavior between properties."]
  };
}
