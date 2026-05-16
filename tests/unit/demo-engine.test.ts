import { describe, expect, it } from "vitest";
import {
  advanceQuietPeriod,
  approveDraft,
  checkoutGuest,
  dispatchDraft,
  generateRecommendationEmail,
  generateDraft,
  generateVoiceBrief,
  runDiscretionBlockDemo,
  updateConsent
} from "@/lib/server/demo-engine";
import { createSeedState } from "@/lib/server/seed-data";

describe("demo engine", () => {
  it("turns checkout into source-grounded memory and critical constraints", () => {
    const state = createSeedState();

    checkoutGuest(state, "guest_jazz_design", "stay_hk_2026_05", "2026-05-15T15:00:00.000Z");

    expect(state.workflowRuns[0].status).toBe("MEMORY_EXTRACTED");
    expect(state.memories.filter((memory) => memory.guestId === "guest_jazz_design")).toHaveLength(2);
    expect(state.livingProfiles.find((profile) => profile.guestId === "guest_jazz_design")?.primaryBucket).toBe("B10");
    expect(state.timelineEvents.some((event) => event.type === "INFERENCE_REJECTED")).toBe(true);
    expect(state.memories.every((memory) => memory.approvedForReuse)).toBe(true);
    expect(state.serviceConstraints.map((constraint) => constraint.label)).toEqual(["No onions", "No pickles", "No tomatoes"]);
    expect(state.serviceConstraints.every((constraint) => constraint.severity === "CRITICAL")).toBe(true);
  });

  it("generates privacy-gated role cards from an opportunity", () => {
    const state = createSeedState();
    checkoutGuest(state, "guest_jazz_design", "stay_hk_2026_05", "2026-05-15T15:00:00.000Z");
    advanceQuietPeriod(state, "guest_jazz_design", 45, "demo_fast_forward");

    const draft = generateDraft(state, "opportunity_darkside_to_scarfes", "warm_concise", "email");

    expect(draft.privacyState).toBe("PASS_WITH_NOTES");
    expect(state.roleCards).toHaveLength(5);
    expect(state.roleCards.find((card) => card.role === "Chef/F&B")?.critical).toContain("No onions");
    expect(state.roleCards.find((card) => card.role === "Manager")?.doNot).toContain("surveillance");
  });

  it("blocks dispatch until staff approval", () => {
    const state = createSeedState();
    checkoutGuest(state, "guest_jazz_design", "stay_hk_2026_05", "2026-05-15T15:00:00.000Z");
    advanceQuietPeriod(state, "guest_jazz_design", 45, "demo_fast_forward");
    generateDraft(state, "opportunity_darkside_to_scarfes", "warm_concise", "email");

    const blocked = dispatchDraft(state, "draft_darkside_scarfes_001", "manager");

    expect(blocked.status).toBe("BLOCKED_BY_PRIVACY");
  });

  it("one-click dispatch routes staff actions and compounds memory after approval", () => {
    const state = createSeedState();
    checkoutGuest(state, "guest_jazz_design", "stay_hk_2026_05", "2026-05-15T15:00:00.000Z");
    advanceQuietPeriod(state, "guest_jazz_design", 45, "demo_fast_forward");
    generateDraft(state, "opportunity_darkside_to_scarfes", "warm_concise", "email");
    generateVoiceBrief(state, "draft_darkside_scarfes_001", "staff_brief_default", false);
    approveDraft(state, "draft_darkside_scarfes_001", "manager", "Approved.");

    const run = dispatchDraft(state, "draft_darkside_scarfes_001", "manager");

    expect(run.status).toBe("COMPLETE");
    expect(state.dispatchActions.some((action) => action.channel === "guest_mobile_preview")).toBe(true);
    expect(state.dispatchActions.some((action) => action.channel === "voice_brief")).toBe(true);
    expect(state.memoryFeedbackSignals.map((signal) => signal.signalType)).toContain("GUEST_PREVIEW_PUBLISHED");
    expect(state.workflowRuns[0].status).toBe("DISPATCH_COMPLETE");
  });

  it("composes a recommendation email from the Living Profile substrate", async () => {
    const state = createSeedState();
    checkoutGuest(state, "guest_jazz_design", "stay_hk_2026_05", "2026-05-15T15:00:00.000Z");

    const result = await generateRecommendationEmail(state, "guest_jazz_design", "email_timer_fire");

    expect(result.privacyState).toBe("PASS_WITH_NOTES");
    expect(state.recommendationEmails[0].subject).toContain("London");
    expect(state.recommendationEmails[0].itinerary).toHaveLength(3);
    expect(state.recommendedProperties[0].propertyId).not.toBe("property_hong_kong");
    expect(state.workflowRuns[0].status).toBe("EMAIL_READY");
  });

  it("keeps consent-withdrawn email visible as blocked", async () => {
    const state = createSeedState();
    checkoutGuest(state, "guest_jazz_design", "stay_hk_2026_05", "2026-05-15T15:00:00.000Z");
    updateConsent(state, "guest_jazz_design", {
      personalizedOutreachEnabled: false,
      source: "guest_mobile_preview"
    });

    const result = await generateRecommendationEmail(state, "guest_jazz_design", "email_timer_fire");

    expect(result.consentState).toBe("WOULD_HAVE_SENT_NOW_BLOCKED");
    expect(result.privacyState).toBe("BLOCK");
    expect(state.recommendationEmails[0].approvalState).toBe("BLOCKED_BY_PRIVACY");
  });

  it("blocks sensitive movement data in the discretion demo", async () => {
    const state = createSeedState();

    const result = await runDiscretionBlockDemo(state, "guest_jazz_design");

    expect(result.verdict).toBe("BLOCK");
    expect(result.blockedInferences.join(" ")).toContain("key-card");
    expect(state.timelineEvents[0].type).toBe("DISCRETION_BLOCKED");
  });
});
