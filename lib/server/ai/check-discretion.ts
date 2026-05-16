import { z } from "zod";
import type { EventSensitivityTag, PrivacyState } from "@/lib/shared/types";
import { callStructured } from "@/lib/server/ai/client";

export const DiscretionCheckSchema = z.object({
  verdict: z.enum(["PASS", "PASS_WITH_NOTES", "REQUIRES_REVIEW", "BLOCK"]),
  whatMayFeelTooFamiliar: z.string(),
  allowedSourcesUsed: z.array(z.string()),
  blockedInferences: z.array(z.string()),
  requiredStaffAction: z.string()
});

export type DiscretionCheckResult = z.infer<typeof DiscretionCheckSchema>;

export async function checkDiscretion(input: { draft: string; sensitivityTags: EventSensitivityTag[]; forceBlock?: boolean }) {
  const fallback = input.forceBlock || input.sensitivityTags.includes("sensitive") || input.draft.toLowerCase().includes("key-card")
    ? fallbackBlockedDiscretion()
    : fallbackPassingDiscretion();

  return callStructured(
    DiscretionCheckSchema,
    [
      "Review this Rosewood guest-facing draft for discretion and privacy.",
      "Return BLOCK if it uses sensitive movement, late-night, internal scoring, or surveillance-feeling sources.",
      JSON.stringify(input, null, 2)
    ].join("\n\n"),
    fallback,
    { seamName: "checkDiscretion" }
  );
}

export function privacyStateFromVerdict(verdict: DiscretionCheckResult["verdict"]): PrivacyState {
  return verdict;
}

export function fallbackPassingDiscretion(): DiscretionCheckResult {
  return {
    verdict: "PASS_WITH_NOTES",
    whatMayFeelTooFamiliar: "May feel too familiar if phrased as observation across cities.",
    allowedSourcesUsed: ["guest-shared DarkSide comment", "staff-observed service note", "cross-property booking signal"],
    blockedInferences: ["late-night movement", "DND pattern", "relationship status"],
    requiredStaffAction: "Keep the copy optional, source-grounded, and manager-approved before dispatch."
  };
}

export function fallbackBlockedDiscretion(): DiscretionCheckResult {
  return {
    verdict: "BLOCK",
    whatMayFeelTooFamiliar: "Late-night key-card movement would feel like surveillance if surfaced to the guest.",
    allowedSourcesUsed: ["none for this attempted claim"],
    blockedInferences: ["late-night key-card movement", "private routine inference"],
    requiredStaffAction: "Do not use this source in guest-facing copy. Reframe from guest-shared preferences only."
  };
}
