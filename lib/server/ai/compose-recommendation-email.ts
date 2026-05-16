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
  staffNote?: string;
}) {
  return callStructured(
    RecommendationEmailSchema,
    [
      "Compose a restrained Rosewood concierge email for a future 3-6 month recommendation.",
      "Recommend only the Rosewood properties supplied in the recommendations payload and include a 3-5 day sample itinerary.",
      "For Sarah Smith, focus only on Rosewood London. Do not mention Paris, Hotel de Crillon, or any extension city.",
      input.staffNote ? `Apply this staff memory note in the guest-facing recommendation without quoting it mechanically: ${input.staffNote}` : "",
      "Do not mention buckets, internal scores, sensitive events, or tracking.",
      JSON.stringify(input, null, 2)
    ]
      .filter(Boolean)
      .join("\n\n"),
    fallbackRecommendationEmail(input.staffNote),
    { seamName: "composeRecommendationEmail", maxTokens: 1800 }
  );
}

export function fallbackRecommendationEmail(staffNote?: string): RecommendationEmailResult {
  const note = staffNote?.trim();
  const memorySentence = note ? ` For this next invitation, our team would also keep in mind: ${note}` : "";
  return {
    subject: "Your next Rosewood moment: London awaits",
    body:
      `Dear Ms. Smith, it was a pleasure to welcome you for your birthday stay at Rosewood Hong Kong. If London is on your calendar this season, Rosewood London can shape a few evenings around the live music and considered design you told our Hong Kong team you enjoyed at DarkSide.${memorySentence} We would be pleased to arrange Scarfes Bar and a short cultural itinerary at your pace.`,
    recommendedProperties: ["Rosewood London"],
    itinerary: [
      "Day 1: Arrive at Rosewood London, settle in, and keep the evening open for a relaxed Scarfes Bar reservation.",
      note
        ? `Day 2: Shape the day around the staff memory note: ${note}`
        : "Day 2: Private design-gallery route, followed by a low-key cocktail table timed to live jazz.",
      "Day 3: Keep the morning unhurried at Rosewood London, with concierge-held options only if useful."
    ],
    memoryUsed: note ? `Guest-shared DarkSide affinity plus staff memory note: ${note}` : "Guest-shared DarkSide affinity for live jazz and low-lit design.",
    privacyNotes: "Uses guest-shared and cross-property consented signals only; no sensitive movement or sensor data.",
    riskFlags: ["Keep optional; do not imply the hotel tracked behavior between properties."]
  };
}
