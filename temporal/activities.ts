import {
  advanceQuietPeriod,
  approveDraft,
  checkoutGuest,
  dispatchDraft,
  generateDraftWithAgent,
  generateRecommendationEmail,
  generateVoiceBrief
} from "@/lib/server/demo-engine";
import { getState, mutateState, saveState } from "@/lib/server/store";

export async function checkoutActivity(guestId: string, stayId: string, checkedOutAt: string) {
  return mutateState((state) => checkoutGuest(state, guestId, stayId, checkedOutAt));
}

export async function advanceQuietPeriodActivity(guestId: string, days: number, reason: string) {
  return mutateState((state) => advanceQuietPeriod(state, guestId, days, reason));
}

export async function generateDraftActivity(opportunityId: string) {
  const state = getState();
  const result = await generateDraftWithAgent(state, opportunityId, "warm_concise", "email");
  saveState(state);
  return result;
}

export async function generateVoiceBriefActivity(draftId: string) {
  return mutateState((state) => generateVoiceBrief(state, draftId, "staff_brief_default", false));
}

export async function approveDraftActivity(draftId: string) {
  return mutateState((state) => approveDraft(state, draftId, "temporal_demo_manager", "Workflow approval demo."));
}

export async function dispatchDraftActivity(draftId: string) {
  return mutateState((state) => dispatchDraft(state, draftId, "temporal_demo_manager"));
}

export async function generateRecommendationEmailActivity(guestId: string) {
  const state = getState();
  const result = await generateRecommendationEmail(state, guestId, "temporal_email_timer");
  saveState(state);
  return result;
}
