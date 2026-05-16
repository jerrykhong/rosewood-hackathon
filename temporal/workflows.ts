import { proxyActivities } from "@temporalio/workflow";
import type * as activities from "./activities";

const activity = proxyActivities<typeof activities>({
  startToCloseTimeout: "1 minute"
});

export async function GuestRelationshipWorkflow(guestId: string, stayId: string, checkedOutAt: string) {
  await activity.checkoutActivity(guestId, stayId, checkedOutAt);
  await activity.advanceQuietPeriodActivity(guestId, 45, "demo_fast_forward");
  const draft = await activity.generateDraftActivity("opportunity_darkside_to_scarfes");
  await activity.generateVoiceBriefActivity(draft.draftId);
  await activity.approveDraftActivity(draft.draftId);
  const dispatch = await activity.dispatchDraftActivity(draft.draftId);
  await activity.generateRecommendationEmailActivity(guestId);
  return dispatch;
}

export async function DispatchOrchestrationWorkflow(draftId: string) {
  return activity.dispatchDraftActivity(draftId);
}
