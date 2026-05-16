import { z } from "zod";
import type { LivingProfile, Memory, Opportunity } from "@/lib/shared/types";
import { callStructured } from "@/lib/server/ai/client";

export const GestureProposalSchema = z.object({
  whyThisGuest: z.string(),
  whyNow: z.string(),
  memoryUsed: z.string(),
  suggestedGesture: z.string(),
  guestFacingCopy: z.string().max(240),
  staffOnlyNotes: z.string(),
  riskFlags: z.array(z.string())
});

export type GestureProposalResult = z.infer<typeof GestureProposalSchema>;

export async function proposeGesture(input: { memory?: Memory; opportunity: Opportunity; livingProfile?: LivingProfile }) {
  return callStructured(
    GestureProposalSchema,
    [
      "Propose a restrained, source-grounded Rosewood hospitality gesture.",
      "Do not use surveillance language. Do not mention competitors. Keep guest-facing copy under 240 characters.",
      JSON.stringify(input, null, 2)
    ].join("\n\n"),
    fallbackGestureProposal(),
    { seamName: "proposeGesture" }
  );
}

export function fallbackGestureProposal(): GestureProposalResult {
  return {
    whyThisGuest: "The guest shared that DarkSide's live jazz, rare spirits, and low-lit design made the stay memorable.",
    whyNow: "The guest has a London stay signal overlapping a Scarfes Bar live jazz evening.",
    memoryUsed: "Guest-shared DarkSide atmosphere memory.",
    suggestedGesture: "Offer to arrange a Scarfes Bar evening if the guest wants a London bar recommendation.",
    guestFacingCopy:
      "While you are in London, our team can help with an evening bar reservation that matches the live jazz atmosphere you told us you enjoyed at DarkSide.",
    staffOnlyNotes: "Keep the suggestion optional and guest-led. Do not imply tracking between cities.",
    riskFlags: ["May feel too familiar if phrased as observation across cities."]
  };
}
