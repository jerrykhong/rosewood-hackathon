import { z } from "zod";
import type { Memory, OutreachDraft, ServiceConstraint } from "@/lib/shared/types";
import { callStructured } from "@/lib/server/ai/client";

export const StaffBriefSchema = z.object({
  spokenScript: z.string().max(320),
  keyMemory: z.string(),
  serviceConstraints: z.array(z.string()),
  doNotSay: z.array(z.string()),
  staffAction: z.string()
});

export type StaffBriefResult = z.infer<typeof StaffBriefSchema>;

export async function generateStaffBriefScript(input: {
  draft: OutreachDraft;
  memories: Memory[];
  serviceConstraints: ServiceConstraint[];
}) {
  return callStructured(
    StaffBriefSchema,
    [
      "Write a concise spoken staff brief for a luxury hotel team.",
      "Keep it under 320 characters and include discretion boundaries.",
      JSON.stringify(input, null, 2)
    ].join("\n\n"),
    fallbackStaffBrief(),
    { seamName: "generateStaffBriefScript" }
  );
}

export function fallbackStaffBrief(): StaffBriefResult {
  return {
    spokenScript:
      "Brief for DarkSide host team. Sarah Smith is checking out on her birthday. Recognition should be discreet. She shared that DarkSide felt memorable for live jazz and low-lit design. Do not imply tracking.",
    keyMemory: "Guest-shared DarkSide atmosphere memory.",
    serviceConstraints: ["No dietary exclusions on file"],
    doNotSay: ["we saw", "we noticed", "we tracked", "internal scoring"],
    staffAction: "Offer Scarfes as an optional recommendation if the guest asks for a London evening plan."
  };
}
