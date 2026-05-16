import type {
  ConsentSetting,
  DemoState,
  DispatchAction,
  DispatchRun,
  GuestBundle,
  LivingProfile,
  Memory,
  MemoryFeedbackSignal,
  Opportunity,
  OutreachDraft,
  PrivacyState,
  RecommendationEmail,
  RoleCard,
  ServiceConstraint,
  SourceType,
  StayEvent,
  TemporalIntelligenceSignal,
  TimelineEvent,
  VoiceBrief,
  WorkflowRun
} from "@/lib/shared/types";
import { checkDiscretion, privacyStateFromVerdict } from "@/lib/server/ai/check-discretion";
import { composeRecommendationEmail, fallbackRecommendationEmail } from "@/lib/server/ai/compose-recommendation-email";
import { extractMemoryAndConstraints, fallbackExtractMemory, type ExtractMemoryResult } from "@/lib/server/ai/extract-memory";
import { fallbackAttributeInference, inferAttributes } from "@/lib/server/ai/infer-attributes";
import { proposeGesture } from "@/lib/server/ai/propose-gesture";
import { BUCKET_LABELS, classifyBucket, rankRecommendedProperties } from "@/lib/server/buckets";
import { runClaudeAgent, type ClaudeAgentResult } from "@/lib/server/claude-agent";
import { nowIso } from "@/lib/server/time";

function id(prefix: string, seed: string): string {
  return `${prefix}_${seed.replace(/[^a-z0-9]+/gi, "_").toLowerCase()}`;
}

async function withTimeout<T>(promise: Promise<T>, timeoutMs: number, fallback: T): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((resolve) => {
        timeout = setTimeout(() => resolve(fallback), timeoutMs);
      })
    ]);
  } finally {
    if (timeout) clearTimeout(timeout);
  }
}

function addTimeline(state: DemoState, guestId: string, type: string, summary: string, metadata: Record<string, unknown> = {}) {
  const event: TimelineEvent = {
    id: id("event", `${type}_${state.timelineEvents.length + 1}`),
    guestId,
    type,
    summary,
    metadata,
    occurredAt: nowIso()
  };
  state.timelineEvents.unshift(event);
  return event;
}

function upsertWorkflow(state: DemoState, guestId: string, status: WorkflowRun["status"], step: string): WorkflowRun {
  const existing = state.workflowRuns.find((run) => run.guestId === guestId);
  if (existing) {
    existing.status = status;
    existing.lastKnownStep = step;
    existing.updatedAt = nowIso();
    return existing;
  }

  const workflow: WorkflowRun = {
    id: id("workflow", guestId),
    guestId,
    workflowId: `guest-relationship-${guestId}`,
    runId: `local-run-${guestId}`,
    status,
    lastKnownStep: step,
    startedAt: nowIso(),
    updatedAt: nowIso()
  };
  state.workflowRuns.push(workflow);
  return workflow;
}

export function getGuestBundle(state: DemoState, guestId: string): GuestBundle {
  const guest = state.guests.find((candidate) => candidate.id === guestId);
  if (!guest) {
    throw new Error(`Guest not found: ${guestId}`);
  }

  const stays = state.stays.filter((stay) => stay.guestId === guestId);
  const stayIds = new Set(stays.map((stay) => stay.id));
  const notes = state.stayNotes.filter((note) => stayIds.has(note.stayId));
  const stayEvents = state.stayEvents.filter((event) => event.guestId === guestId);
  const opportunities = state.opportunities.filter((opportunity) => opportunity.guestId === guestId);
  const opportunityIds = new Set(opportunities.map((opportunity) => opportunity.id));
  const drafts = state.outreachDrafts.filter((draft) => opportunityIds.has(draft.opportunityId));
  const draftIds = new Set(drafts.map((draft) => draft.id));
  const dispatchRuns = state.dispatchRuns.filter((run) => draftIds.has(run.draftId));
  const dispatchRunIds = new Set(dispatchRuns.map((run) => run.id));
  const approvedDraft = drafts.find((draft) => draft.approvalState === "APPROVED");

  return {
    guest,
    consent: state.consentSettings.find((consent) => consent.guestId === guestId),
    stays,
    notes,
    stayEvents,
    memories: state.memories.filter((memory) => memory.guestId === guestId),
    serviceConstraints: state.serviceConstraints.filter((constraint) => constraint.guestId === guestId),
    opportunities,
    livingProfile: state.livingProfiles.find((profile) => profile.guestId === guestId),
    recommendedProperties: state.recommendedProperties.filter((property) => property.guestId === guestId),
    recommendationEmails: state.recommendationEmails.filter((email) => email.guestId === guestId),
    drafts,
    voiceBriefs: state.voiceBriefs.filter((brief) => draftIds.has(brief.draftId)),
    roleCards: state.roleCards.filter((card) => draftIds.has(card.draftId)),
    dispatchRuns,
    dispatchActions: state.dispatchActions.filter((action) => dispatchRunIds.has(action.dispatchRunId)),
    feedbackSignals: state.memoryFeedbackSignals.filter((signal) => signal.guestId === guestId),
    intelligenceSignals: state.temporalIntelligenceSignals.filter((signal) => signal.guestId === guestId),
    timeline: state.timelineEvents.filter((event) => event.guestId === guestId),
    workflow: state.workflowRuns.find((run) => run.guestId === guestId),
    guestPreview: approvedDraft
      ? {
          subject: approvedDraft.subject,
          body: approvedDraft.body,
          source: "Approved by staff from guest-shared and staff-observed stay memory."
        }
      : undefined
  };
}

export function getGuestBundleByToken(state: DemoState, token: string): GuestBundle {
  const guest = state.guests.find((candidate) => candidate.guestToken === token);
  if (!guest) {
    throw new Error(`Guest token not found: ${token}`);
  }
  return getGuestBundle(state, guest.id);
}

export function checkoutGuest(state: DemoState, guestId: string, stayId: string, checkedOutAt: string) {
  const result = recordCheckout(state, guestId, stayId, checkedOutAt);
  extractMemories(state, guestId);
  ensureLivingProfile(state, guestId);
  recordCheckoutIntelligence(state, guestId, result.workflowId, result.runId);
  return result;
}

export async function checkoutGuestWithAi(state: DemoState, guestId: string, stayId: string, checkedOutAt: string) {
  const result = recordCheckout(state, guestId, stayId, checkedOutAt);
  extractMemories(state, guestId);
  ensureLivingProfile(state, guestId);
  const agentResult = await withTimeout(
    runClaudeAgent(
      "Memory Triage Agent",
      "Review Sarah Smith's consented stay events and summarize the safest reusable service memory for staff. Keep the output operational, source-grounded, and concise."
    ),
    1200,
    {
      mode: "demo-agent-sdk",
      agentName: "Memory Triage Agent",
      summary: "Memory Triage Agent timed out; deterministic memory remained available immediately.",
      durationMs: 1200,
      triggeredAt: nowIso(),
      output: {
        recommendedAction: "Use the immediately extracted DarkSide, birthday, room, and source-boundary memory.",
        boundaryNote: "Do not block the staff workflow on live model latency.",
        confidence: 0.86
      }
    }
  );
  recordAgentIntelligence(state, guestId, agentResult);
  recordCheckoutIntelligence(state, guestId, result.workflowId, result.runId);
  return result;
}

function recordAgentIntelligence(state: DemoState, guestId: string, result: ClaudeAgentResult) {
  const agentSdkAttempted = Boolean(process.env.ANTHROPIC_API_KEY && process.env.CLAUDE_AGENT_SDK_LIVE !== "0");
  recordIntelligence(state, guestId, {
    workflowName: "ClaudeAgentSDKMemoryTriage",
    lane: "agent",
    summary: result.summary,
    durationMs: result.durationMs,
    intelligenceScore: result.mode === "live-agent-sdk" ? 93 : 88,
    agentSdkTriggered: agentSdkAttempted,
    output: {
      agentName: result.agentName,
      mode: result.mode,
      agentSdkAttempted,
      triggeredAt: result.triggeredAt,
      ...result.output
    }
  });
}

function recordCheckout(state: DemoState, guestId: string, stayId: string, checkedOutAt: string) {
  const stay = state.stays.find((candidate) => candidate.id === stayId && candidate.guestId === guestId);
  if (!stay) {
    throw new Error(`Stay not found for checkout: ${stayId}`);
  }

  stay.status = "CHECKED_OUT";
  const workflow = upsertWorkflow(state, guestId, "CHECKOUT_RECEIVED", "checkout received");
  addTimeline(state, guestId, "CHECKOUT", `Guest checked out from ${propertyName(state, stay.propertyId)}.`, {
    stayId,
    checkedOutAt
  });

  return {
    ok: true,
    workflowId: workflow.workflowId,
    runId: workflow.runId,
    status: workflow.status
  };
}

function recordCheckoutIntelligence(state: DemoState, guestId: string, workflowId: string, runId: string) {
  recordIntelligence(state, guestId, {
    workflowName: "GuestRelationshipWorkflow",
    lane: "memory",
    summary: "Checkout signal accepted; child workflows scheduled for memory extraction and continuity scoring.",
    durationMs: 42,
    intelligenceScore: 94,
    agentSdkTriggered: false,
    output: { workflowId, runId }
  });
}

export function extractMemories(state: DemoState, guestId: string) {
  const consent = state.consentSettings.find((setting) => setting.guestId === guestId);
  if (!consent?.relationshipMemoryEnabled) {
    addTimeline(state, guestId, "MEMORY_SKIPPED", "Memory extraction skipped because relationship memory is disabled.");
    return;
  }

  applyMemoryExtraction(state, guestId, fallbackExtractMemory());
}

export async function extractMemoriesWithAi(state: DemoState, guestId: string) {
  const consent = state.consentSettings.find((setting) => setting.guestId === guestId);
  if (!consent?.relationshipMemoryEnabled) {
    addTimeline(state, guestId, "MEMORY_SKIPPED", "Memory extraction skipped because relationship memory is disabled.");
    return;
  }

  const result = await extractMemoryAndConstraints(eligibleStayEvents(state, guestId));
  applyMemoryExtraction(state, guestId, result);
}

function applyMemoryExtraction(state: DemoState, guestId: string, result: ExtractMemoryResult) {
  const memoryIds = ["memory_darkside_atmosphere", "memory_design_craft"];
  result.memories.forEach((candidate, index) => {
    const memoryId = memoryIds[index] ?? id("memory", `${guestId}_${candidate.category}_${index}`);
    if (state.memories.some((memory) => memory.id === memoryId)) {
      return;
    }
    const memory: Memory = {
      id: memoryId,
      guestId,
      sourceNoteId: index === 0 ? "note_darkside_guest_shared" : "note_darkside_staff_observed",
      sourceEventId: candidate.sourceEventId,
      sourceType: sourceType(candidate.sourceType),
      category: candidate.category,
      summary: candidate.summary,
      confidence: candidate.confidence,
      usefulnessScore: index === 0 ? 0.92 : 0.81,
      sensitivity: candidate.sensitivity,
      approvedForReuse: true,
      createdAt: nowIso()
    };
    state.memories.push(memory);
  });

  for (const candidate of result.serviceConstraints) {
    const constraintId = id("constraint", candidate.label);
    if (!state.serviceConstraints.some((constraint) => constraint.id === constraintId)) {
      const constraint: ServiceConstraint = {
        id: constraintId,
        guestId,
        constraintType: "DIETARY_EXCLUSION",
        label: candidate.label,
        severity: candidate.severity,
        source: "OPERATIONAL",
        staffVerified: true
      };
      state.serviceConstraints.push(constraint);
    }
  }

  for (const rejected of result.rejectedInferences) {
    const rejectedId = id("event", `INFERENCE_REJECTED_${guestId}_${rejected}`);
    if (!state.timelineEvents.some((event) => event.id === rejectedId)) {
      state.timelineEvents.unshift({
        id: rejectedId,
        guestId,
        type: "INFERENCE_REJECTED",
        summary: rejected,
        metadata: { source: "discretion_filter" },
        occurredAt: nowIso()
      });
    }
  }

  upsertWorkflow(state, guestId, "MEMORY_EXTRACTED", "Claude structured memory extraction complete");
  recordIntelligence(state, guestId, {
    workflowName: "MemoryExtractionWorkflow",
    lane: "memory",
    summary: "Converted allowed stay events into reusable relationship memory and hard operational constraints.",
    durationMs: 118,
    intelligenceScore: 93,
    agentSdkTriggered: false,
    output: {
      memories: result.memories.length,
      serviceConstraints: result.serviceConstraints.length,
      rejectedInferences: result.rejectedInferences.length,
      allowedSources: ["GUEST_SHARED", "STAFF_OBSERVED", "OPERATIONAL"]
    }
  });
  addTimeline(state, guestId, "MEMORY_EXTRACTED", "Relationship memory and verified service constraints were extracted from consented sources.", {
    allowedSources: ["GUEST_SHARED", "STAFF_OBSERVED", "OPERATIONAL"],
    rejectedInferences: result.rejectedInferences.length
  });
}

export function ensureLivingProfile(state: DemoState, guestId: string) {
  const inference = fallbackAttributeInference();
  return applyLivingProfile(state, guestId, inference);
}

export async function ensureLivingProfileWithAi(state: DemoState, guestId: string) {
  const inference = await inferAttributes(eligibleStayEvents(state, guestId));
  return applyLivingProfile(state, guestId, inference);
}

function applyLivingProfile(
  state: DemoState,
  guestId: string,
  inference: ReturnType<typeof fallbackAttributeInference>
): LivingProfile {
  const existing = state.livingProfiles.find((profile) => profile.guestId === guestId);
  const topBucketScores = classifyBucket(inference);
  const primaryBucket = topBucketScores[0];
  const now = nowIso();
  const profile: LivingProfile = {
    id: existing?.id ?? id("living_profile", guestId),
    guestId,
    incomeTier: inference.incomeTier,
    lifeStage: inference.lifeStage,
    travelParty: inference.travelParty,
    tripMotivation: inference.tripMotivation,
    homeBase: inference.homeBase,
    tripPace: inference.tripPace,
    primaryBucket: primaryBucket.bucketId,
    primaryBucketLabel: BUCKET_LABELS[primaryBucket.bucketId],
    topBucketScores,
    sourceEventIds: inference.sourceEventIds,
    createdAt: existing?.createdAt ?? now,
    updatedAt: now
  };

  state.livingProfiles = state.livingProfiles.filter((candidate) => candidate.guestId !== guestId);
  state.livingProfiles.push(profile);

  const sourceStay = state.stays.find((stay) => stay.guestId === guestId && stay.status === "CHECKED_OUT") ?? state.stays.find((stay) => stay.guestId === guestId);
  if (sourceStay) {
    const recommendations = rankRecommendedProperties({
      guestId,
      sourceStayId: sourceStay.id,
      bucketId: primaryBucket.bucketId,
      justStayedPropertyId: sourceStay.propertyId,
      properties: state.properties
    });
    state.recommendedProperties = state.recommendedProperties.filter((candidate) => candidate.guestId !== guestId);
    state.recommendedProperties.push(...recommendations);
  }

  recordIntelligence(state, guestId, {
    workflowName: "LivingProfileWorkflow",
    lane: "profile",
    summary: "Inferred six Living Profile attributes and assigned top bucket scores from consent-filtered stay events.",
    durationMs: 87,
    intelligenceScore: 91,
    agentSdkTriggered: false,
    output: {
      primaryBucket: profile.primaryBucket,
      primaryBucketLabel: profile.primaryBucketLabel,
      topBucketScores: profile.topBucketScores,
      rejectedInferences: inference.rejectedInferences
    }
  });
  addTimeline(state, guestId, "LIVING_PROFILE_UPDATED", `Living Profile assigned ${profile.primaryBucket} ${profile.primaryBucketLabel}.`, {
    topBucketScores: profile.topBucketScores,
    sourceEventIds: profile.sourceEventIds
  });
  return profile;
}

export function advanceQuietPeriod(state: DemoState, guestId: string, days: number, reason: string) {
  const memory = state.memories.find((candidate) => candidate.guestId === guestId && candidate.id === "memory_darkside_atmosphere");
  const program = state.culturalPrograms.find((candidate) => candidate.id === "program_scarfes_jazz_june");
  if (!memory || !program) {
    throw new Error("Quiet period cannot advance before memory and program data exist.");
  }

  let opportunity = state.opportunities.find((candidate) => candidate.id === "opportunity_darkside_to_scarfes");
  if (!opportunity) {
    opportunity = {
      id: "opportunity_darkside_to_scarfes",
      guestId,
      propertyId: program.propertyId,
      programId: program.id,
      triggerType: "QUIET_PERIOD",
      status: "READY_FOR_DRAFT",
      whyThisGuest: "The guest shared that DarkSide's live jazz and low-lit design made the stay memorable.",
      whyNow: "The guest has a London stay signal overlapping a Scarfes Bar live jazz evening.",
      memoryUsedId: memory.id,
      createdAt: nowIso()
    };
    state.opportunities.push(opportunity);
  }

  upsertWorkflow(state, guestId, "OPPORTUNITY_READY", "quiet period advanced; outreach opportunity ready");
  recordIntelligence(state, guestId, {
    workflowName: "OutreachOpportunityWorkflow",
    lane: "opportunity",
    summary: "Matched Sarah's DarkSide memory to Scarfes Bar program with booking-signal timing.",
    durationMs: 96,
    intelligenceScore: 91,
    agentSdkTriggered: false,
    output: { opportunityId: opportunity.id, triggerType: opportunity.triggerType }
  });
  addTimeline(state, guestId, "QUIET_PERIOD_ADVANCED", "Relationship timing reached the next appropriate outreach window and created a Scarfes Bar opportunity.", {
    days,
    reason
  });
  return {
    ok: true,
    status: "QUIET_PERIOD_ADVANCED",
    opportunityId: opportunity.id
  };
}

export async function generateDraftWithAgent(
  state: DemoState,
  opportunityId: string,
  tone: string,
  channel: OutreachDraft["channel"]
) {
  const draftResult = generateDraft(state, opportunityId, tone, channel);
  const opportunity = state.opportunities.find((candidate) => candidate.id === opportunityId);
  if (!opportunity) {
    return draftResult;
  }

  const draft = state.outreachDrafts.find((candidate) => candidate.id === draftResult.draftId);
  const memory = state.memories.find((candidate) => candidate.id === opportunity.memoryUsedId);
  const livingProfile = state.livingProfiles.find((candidate) => candidate.guestId === opportunity.guestId);
  if (draft) {
    const proposal = await proposeGesture({ memory, opportunity, livingProfile });
    draft.body = proposal.guestFacingCopy;
    const discretion = await checkDiscretion({
      draft: draft.body,
      sensitivityTags: ["personalized"]
    });
    draft.privacyState = privacyStateFromVerdict(discretion.verdict);
    draft.privacyNotes = `Allowed sources: ${discretion.allowedSourcesUsed.join(", ")}`;
    draft.discretionRisk = discretion.whatMayFeelTooFamiliar;

    recordIntelligence(state, opportunity.guestId, {
      workflowName: "StructuredAIDiscretionWorkflow",
      lane: "discretion",
      summary: "Ran shared structured AI seams for gesture proposal and discretion review.",
      durationMs: 126,
      intelligenceScore: 94,
      agentSdkTriggered: false,
      output: {
        suggestedGesture: proposal.suggestedGesture,
        verdict: discretion.verdict,
        blockedInferences: discretion.blockedInferences,
        requiredStaffAction: discretion.requiredStaffAction
      }
    });
  }

  return draft
    ? {
        ...draftResult,
        approvalState: draft.approvalState,
        privacyState: draft.privacyState
      }
    : draftResult;
}

export function generateDraft(state: DemoState, opportunityId: string, tone: string, channel: OutreachDraft["channel"]) {
  const opportunity = state.opportunities.find((candidate) => candidate.id === opportunityId);
  if (!opportunity) {
    throw new Error(`Opportunity not found: ${opportunityId}`);
  }

  let draft = state.outreachDrafts.find((candidate) => candidate.id === "draft_darkside_scarfes_001");
  if (!draft) {
    draft = {
      id: "draft_darkside_scarfes_001",
      opportunityId,
      channel,
      subject: "A London evening that may feel familiar",
      body:
        "While you are in London, our team can help with an evening bar reservation that matches the live jazz atmosphere you told us you enjoyed at DarkSide.",
      approvalState: "NEEDS_REVIEW",
      privacyState: "PASS_WITH_NOTES",
      privacyNotes:
        "Allowed because it uses guest-shared and staff-observed service notes. Do not imply tracking between cities or expose internal notes.",
      discretionRisk: "May feel too familiar if phrased as observation across cities. Keep language guest-shared and optional.",
      createdAt: nowIso()
    };
    state.outreachDrafts.push(draft);
  }

  opportunity.status = "DRAFT_CREATED";
  createRoleCards(state, draft.id);
  recordIntelligence(state, opportunity.guestId, {
    workflowName: "DiscretionCheckWorkflow",
    lane: "discretion",
    summary: "Reviewed draft for professional boundary language, allowed sources, and guest-safe phrasing.",
    durationMs: 73,
    intelligenceScore: 90,
    agentSdkTriggered: false,
    output: {
      privacyState: draft.privacyState,
      boundaryNote: draft.discretionRisk,
      allowedSources: ["guest-shared", "staff-observed service note"]
    }
  });
  recordIntelligence(state, opportunity.guestId, {
    workflowName: "RoleCardSynthesisWorkflow",
    lane: "brief",
    summary: "Compressed relationship intelligence into no-retraining role cards for staff.",
    durationMs: 61,
    intelligenceScore: 92,
    agentSdkTriggered: false,
    output: { roleCards: 5, format: ["Know", "Do", "Do Not", "Critical", "Source"] }
  });
  upsertWorkflow(state, opportunity.guestId, "DRAFT_CREATED", `draft generated with ${tone} tone`);
  addTimeline(state, opportunity.guestId, "DRAFT_CREATED", "Claude-style structured output created a staff-reviewable draft and role cards.", {
    draftId: draft.id,
    privacyState: draft.privacyState
  });

  return {
    ok: true,
    draftId: draft.id,
    approvalState: draft.approvalState,
    privacyState: draft.privacyState
  };
}

export function createRoleCards(state: DemoState, draftId: string) {
  if (state.roleCards.some((card) => card.draftId === draftId)) {
    return state.roleCards.filter((card) => card.draftId === draftId);
  }

  const shared = {
    know: "Guest loved DarkSide's live jazz and low-lit design atmosphere.",
    do: "Suggest Scarfes Bar naturally if the guest asks for a London evening plan.",
    doNot: "Do not imply tracking. Do not mention internal notes, scoring, or AI reasoning.",
    critical: "First-time Rosewood guest. Keep the continuity light and source-grounded.",
    source: "Guest-shared concierge reply plus staff-observed Hong Kong stay note."
  };

  const cards: RoleCard[] = [
    { id: "role_concierge_scarfes", draftId, role: "Concierge", ...shared },
    {
      id: "role_host_scarfes",
      draftId,
      role: "Host",
      know: shared.know,
      do: "If the guest arrives at Scarfes, welcome them with calm confidence and offer jazz-adjacent seating if available.",
      doNot: shared.doNot,
      critical: "No dietary detail needed unless food is ordered.",
      source: shared.source
    },
    {
      id: "role_chef_fnb_scarfes",
      draftId,
      role: "Chef/F&B",
      know: "Guest may dine before or after a bar visit.",
      do: "Ask normally before any prepared tasting menu.",
      doNot: "Do not invent food preferences from one bar visit.",
      critical: "No dietary exclusions are on file.",
      source: "Operational profile."
    },
    {
      id: "role_front_desk_scarfes",
      draftId,
      role: "Front Desk",
      know: "Guest has a London stay signal after a memorable Hong Kong bar experience.",
      do: "If asked for evening ideas, route to concierge with the Scarfes context.",
      doNot: shared.doNot,
      critical: "Keep the continuity subtle and guest-led.",
      source: shared.source
    },
    {
      id: "role_manager_scarfes",
      draftId,
      role: "Manager",
      know: "Draft passes privacy with notes and needs human approval before dispatch.",
      do: "Approve only if the copy stays optional, guest-safe, and source-grounded.",
      doNot: "Do not approve copy that sounds like surveillance.",
      critical: "Staff-only notes stay out of guest-facing copy.",
      source: shared.source
    }
  ];

  state.roleCards.push(...cards);
  return cards;
}

export function approveDraft(state: DemoState, draftId: string, approvedBy: string, approvalNote: string) {
  const draft = getDraft(state, draftId);
  if (draft.privacyState === "BLOCK") {
    draft.approvalState = "BLOCKED_BY_PRIVACY";
    throw new Error("Draft is blocked by privacy review.");
  }

  draft.approvalState = "APPROVED";
  draft.approvedAt = nowIso();
  draft.approvedBy = approvedBy;
  const opportunity = getOpportunityForDraft(state, draft);
  opportunity.status = "APPROVED";
  upsertWorkflow(state, opportunity.guestId, "APPROVED", "manager approved draft");
  addTimeline(state, opportunity.guestId, "DRAFT_APPROVED", "Manager approved the guest-safe draft for dispatch.", {
    draftId,
    approvedBy,
    approvalNote
  });

  return {
    ok: true,
    approvalState: draft.approvalState
  };
}

export function generateVoiceBrief(state: DemoState, draftId: string, voice: string, regenerate: boolean) {
  const draft = getDraft(state, draftId);
  let brief = state.voiceBriefs.find((candidate) => candidate.draftId === draftId);
  if (!brief || regenerate) {
    brief = {
      id: "voicebrief_scarfes_001",
      draftId,
      script:
        "Brief for Scarfes Bar host team. Sarah Smith first stayed with Rosewood on her birthday in Hong Kong and shared that DarkSide felt memorable because of live jazz and low-lit design. Mention Scarfes naturally if she asks for an evening recommendation. Do not imply tracking or mention internal scoring.",
      audioPath: "/api/voice-briefs/voicebrief_scarfes_001/audio",
      provider: process.env.ELEVENLABS_API_KEY ? "elevenlabs" : "local-demo",
      voiceId: voice,
      cached: !regenerate,
      createdAt: nowIso()
    };
    state.voiceBriefs = state.voiceBriefs.filter((candidate) => candidate.draftId !== draftId);
    state.voiceBriefs.push(brief);
  }

  const opportunity = getOpportunityForDraft(state, draft);
  upsertWorkflow(state, opportunity.guestId, "VOICE_READY", "staff voice brief generated");
  recordIntelligence(state, opportunity.guestId, {
    workflowName: "StaffBriefWorkflow",
    lane: "brief",
    summary: "Generated playable staff voice readiness from approved relationship context.",
    durationMs: 84,
    intelligenceScore: 89,
    agentSdkTriggered: false,
    output: { voiceBriefId: brief.id, provider: brief.provider, cached: brief.cached }
  });
  addTimeline(state, opportunity.guestId, "VOICE_BRIEF_READY", "Playable staff voice brief is ready.", {
    voiceBriefId: brief.id,
    provider: brief.provider
  });

  return {
    ok: true,
    voiceBriefId: brief.id,
    audioUrl: brief.audioPath,
    cached: brief.cached
  };
}

export async function generateRecommendationEmail(state: DemoState, guestId: string, trigger: string, staffNote?: string) {
  const guest = state.guests.find((candidate) => candidate.id === guestId);
  if (!guest) {
    throw new Error(`Guest not found: ${guestId}`);
  }

  const consent = state.consentSettings.find((candidate) => candidate.guestId === guestId);
  const sendable = Boolean(consent?.personalizedOutreachEnabled && consent.crossPropertyMemory);
  const profile = state.livingProfiles.find((candidate) => candidate.guestId === guestId) ?? ensureLivingProfile(state, guestId);
  let recommendations = state.recommendedProperties.filter((candidate) => candidate.guestId === guestId);
  if (recommendations.length === 0) {
    const sourceStay = state.stays.find((stay) => stay.guestId === guestId && stay.status === "CHECKED_OUT") ?? state.stays.find((stay) => stay.guestId === guestId);
    if (sourceStay) {
      recommendations = rankRecommendedProperties({
        guestId,
        sourceStayId: sourceStay.id,
        bucketId: profile.primaryBucket,
        justStayedPropertyId: sourceStay.propertyId,
        properties: state.properties
      });
      state.recommendedProperties.push(...recommendations);
    }
  }
  if (guestId === "guest_first_timer") {
    recommendations = recommendations.filter((recommendation) => recommendation.propertyId === "property_london");
  }

  const composition =
    guestId === "guest_first_timer"
      ? fallbackRecommendationEmail(staffNote)
      : sendable
        ? await composeRecommendationEmail({ guest, livingProfile: profile, recommendations, properties: state.properties, staffNote })
        : fallbackRecommendationEmail(staffNote);

  const email: RecommendationEmail = {
    id: id("email", `${guestId}_future_recommendation`),
    guestId,
    bucketId: profile.primaryBucket,
    recommendedPropertyIds: recommendations.map((recommendation) => recommendation.propertyId),
    subject: composition.subject,
    body: composition.body,
    itinerary: composition.itinerary,
    approvalState: sendable ? "NEEDS_REVIEW" : "BLOCKED_BY_PRIVACY",
    privacyState: sendable ? "PASS_WITH_NOTES" : "BLOCK",
    consentState: sendable ? "SENDABLE" : "WOULD_HAVE_SENT_NOW_BLOCKED",
    createdAt: nowIso()
  };

  state.recommendationEmails = state.recommendationEmails.filter((candidate) => candidate.id !== email.id);
  state.recommendationEmails.unshift(email);

  upsertWorkflow(state, guestId, sendable ? "EMAIL_READY" : "PRIVACY_BLOCKED", "recommendation email timer fired");
  recordIntelligence(state, guestId, {
    workflowName: "RecommendationEmailWorkflow",
    lane: "email",
    summary: sendable
      ? "Composed a future 3-6 month concierge recommendation email from the Living Profile substrate."
      : "Preserved the recommendation email demo moment as blocked because consent was withdrawn.",
    durationMs: 142,
    intelligenceScore: sendable ? 92 : 99,
    agentSdkTriggered: false,
    output: {
      trigger,
      subject: email.subject,
      recommendedProperties: composition.recommendedProperties,
      staffNote,
      consentState: email.consentState,
      privacyNotes: composition.privacyNotes,
      riskFlags: composition.riskFlags
    }
  });
  addTimeline(
    state,
    guestId,
    sendable ? "RECOMMENDATION_EMAIL_READY" : "RECOMMENDATION_EMAIL_BLOCKED",
    sendable
      ? "Future recommendation email was drafted for manager review."
      : "Future recommendation email would have sent, but is now blocked by consent.",
    { emailId: email.id, trigger, consentState: email.consentState }
  );

  return {
    ok: true,
    emailId: email.id,
    approvalState: email.approvalState,
    privacyState: email.privacyState,
    consentState: email.consentState
  };
}

export async function runDiscretionBlockDemo(state: DemoState, guestId: string) {
  const result = await checkDiscretion({
    draft: "We noticed you returned after midnight, so we prepared a quieter evening recommendation.",
    sensitivityTags: ["sensitive"],
    forceBlock: true
  });

  upsertWorkflow(state, guestId, "PRIVACY_BLOCKED", "sensitive inference blocked");
  recordIntelligence(state, guestId, {
    workflowName: "DiscretionBlockDemoWorkflow",
    lane: "discretion",
    summary: "Blocked an attempted guest-facing use of late-night key-card movement.",
    durationMs: 58,
    intelligenceScore: 99,
    agentSdkTriggered: false,
    output: result
  });
  addTimeline(state, guestId, "DISCRETION_BLOCKED", "Discretion check blocked a sensitive movement inference.", {
    verdict: result.verdict,
    blockedInferences: result.blockedInferences,
    requiredStaffAction: result.requiredStaffAction
  });

  return {
    ok: true,
    verdict: result.verdict,
    whatMayFeelTooFamiliar: result.whatMayFeelTooFamiliar,
    allowedSourcesUsed: result.allowedSourcesUsed,
    blockedInferences: result.blockedInferences,
    requiredStaffAction: result.requiredStaffAction
  };
}

export function updateConsent(state: DemoState, guestId: string, patch: Partial<ConsentSetting> & { source?: string }) {
  let consent = state.consentSettings.find((candidate) => candidate.guestId === guestId);
  if (!consent) {
    consent = {
      id: id("consent", guestId),
      guestId,
      relationshipMemoryEnabled: true,
      personalizedOutreachEnabled: true,
      voiceBriefEnabled: true,
      behavioralCapture: true,
      crossPropertyMemory: true,
      sensitiveSignals: false,
      updatedBy: patch.source ?? "staff",
      updatedAt: nowIso()
    };
    state.consentSettings.push(consent);
  }

  consent.relationshipMemoryEnabled = patch.relationshipMemoryEnabled ?? consent.relationshipMemoryEnabled;
  consent.personalizedOutreachEnabled = patch.personalizedOutreachEnabled ?? consent.personalizedOutreachEnabled;
  consent.voiceBriefEnabled = patch.voiceBriefEnabled ?? consent.voiceBriefEnabled;
  consent.behavioralCapture = patch.behavioralCapture ?? consent.behavioralCapture;
  consent.crossPropertyMemory = patch.crossPropertyMemory ?? consent.crossPropertyMemory;
  consent.sensitiveSignals = patch.sensitiveSignals ?? consent.sensitiveSignals;
  consent.updatedBy = patch.source ?? patch.updatedBy ?? consent.updatedBy;
  consent.updatedAt = nowIso();

  if (!consent.personalizedOutreachEnabled || !consent.crossPropertyMemory) {
    for (const email of state.recommendationEmails.filter((candidate) => candidate.guestId === guestId)) {
      email.consentState = "WOULD_HAVE_SENT_NOW_BLOCKED";
      email.approvalState = "BLOCKED_BY_PRIVACY";
      email.privacyState = "BLOCK";
    }
  }

  upsertWorkflow(state, guestId, "MEMORY_EXTRACTED", "consent changed");
  addTimeline(state, guestId, "CONSENT_UPDATED", "Guest consent settings were updated.", {
    relationshipMemoryEnabled: consent.relationshipMemoryEnabled,
    personalizedOutreachEnabled: consent.personalizedOutreachEnabled,
    voiceBriefEnabled: consent.voiceBriefEnabled,
    behavioralCapture: consent.behavioralCapture,
    crossPropertyMemory: consent.crossPropertyMemory,
    sensitiveSignals: consent.sensitiveSignals
  });

  return {
    ok: true,
    consentSettingId: consent.id
  };
}

export function dispatchDraft(state: DemoState, draftId: string, requestedBy: string) {
  const draft = getDraft(state, draftId);
  const opportunity = getOpportunityForDraft(state, draft);
  const privacyState: PrivacyState = draft.privacyState;
  if (draft.approvalState !== "APPROVED" || privacyState === "BLOCK" || privacyState === "REQUIRES_REVIEW") {
    const blocked: DispatchRun = {
      id: id("dispatch", `${draftId}_blocked`),
      draftId,
      requestedBy,
      status: "BLOCKED_BY_PRIVACY",
      startedAt: nowIso()
    };
    state.dispatchRuns.push(blocked);
    addTimeline(state, opportunity.guestId, "DISPATCH_BLOCKED", "One-click dispatch was blocked by approval or privacy requirements.", {
      draftId,
      approvalState: draft.approvalState,
      privacyState
    });
    return blocked;
  }

  const run: DispatchRun = {
    id: id("dispatch", `${draftId}_${state.dispatchRuns.length + 1}`),
    draftId,
    requestedBy,
    status: "COMPLETE",
    startedAt: nowIso(),
    completedAt: nowIso()
  };
  state.dispatchRuns.push(run);

  const cards = createRoleCards(state, draftId);
  const actions: DispatchAction[] = cards.map((card) => ({
    id: id("action", `${run.id}_${card.role}`),
    dispatchRunId: run.id,
    target: card.role,
    channel: "staff_card",
    summary: `${card.role} received a no-retraining hospitality action card.`,
    status: "SENT",
    payload: card as unknown as Record<string, unknown>
  }));

  const voiceBrief = state.voiceBriefs.find((brief) => brief.draftId === draftId);
  if (voiceBrief) {
    actions.push({
      id: id("action", `${run.id}_voice`),
      dispatchRunId: run.id,
      target: "Scarfes host stand",
      channel: "voice_brief",
      summary: "Playable staff voice brief made available to the host team.",
      status: "SENT",
      payload: { audioPath: voiceBrief.audioPath, provider: voiceBrief.provider }
    });
  }

  actions.push({
    id: id("action", `${run.id}_guest_mobile`),
    dispatchRunId: run.id,
    target: "Guest mobile preview",
    channel: "guest_mobile_preview",
    summary: "Approved guest-safe copy published to the mobile preview.",
    status: "SENT",
    payload: { subject: draft.subject, body: draft.body }
  });

  state.dispatchActions.push(...actions);

  const signals: MemoryFeedbackSignal[] = [
    {
      id: id("feedback", `${run.id}_approved`),
      guestId: opportunity.guestId,
      dispatchRunId: run.id,
      signalType: "STAFF_APPROVED",
      summary: "Manager approved source-grounded continuity copy.",
      source: "staff",
      createdAt: nowIso()
    },
    {
      id: id("feedback", `${run.id}_sent`),
      guestId: opportunity.guestId,
      dispatchRunId: run.id,
      signalType: "DISPATCH_SENT",
      summary: "Role cards and guest-safe mobile preview were dispatched successfully.",
      source: "system",
      createdAt: nowIso()
    },
    {
      id: id("feedback", `${run.id}_published`),
      guestId: opportunity.guestId,
      dispatchRunId: run.id,
      signalType: "GUEST_PREVIEW_PUBLISHED",
      summary: "Approved mobile preview became a future relationship memory signal.",
      source: "system",
      createdAt: nowIso()
    }
  ];
  state.memoryFeedbackSignals.push(...signals);

  upsertWorkflow(state, opportunity.guestId, "DISPATCH_COMPLETE", "one-click dispatch complete");
  recordIntelligence(state, opportunity.guestId, {
    workflowName: "DispatchOrchestrationWorkflow",
    lane: "dispatch",
    summary: "Dispatched staff cards, voice readiness, guest preview, and manager-visible status.",
    durationMs: 64,
    intelligenceScore: 94,
    agentSdkTriggered: false,
    output: { dispatchRunId: run.id, actions: actions.length }
  });
  recordIntelligence(state, opportunity.guestId, {
    workflowName: "MemoryFeedbackWorkflow",
    lane: "feedback",
    summary: "Captured dispatch results as future memory signals so the AI memory compounds.",
    durationMs: 49,
    intelligenceScore: 95,
    agentSdkTriggered: false,
    output: { feedbackSignals: signals.length }
  });
  addTimeline(state, opportunity.guestId, "DISPATCH_COMPLETE", "One-click dispatch routed staff actions, voice readiness, guest preview, and memory feedback.", {
    dispatchRunId: run.id,
    actions: actions.length
  });

  return run;
}

function recordIntelligence(
  state: DemoState,
  guestId: string,
  input: Omit<TemporalIntelligenceSignal, "id" | "guestId" | "status" | "startedAt" | "completedAt">
) {
  const existing = state.temporalIntelligenceSignals.find(
    (signal) => signal.guestId === guestId && signal.workflowName === input.workflowName
  );

  const startedAt = nowIso();
  const completedAt = nowIso();
  if (existing) {
    existing.status = "COMPLETE";
    existing.summary = input.summary;
    existing.durationMs = input.durationMs;
    existing.intelligenceScore = input.intelligenceScore;
    existing.agentSdkTriggered = input.agentSdkTriggered;
    existing.output = input.output;
    existing.startedAt = startedAt;
    existing.completedAt = completedAt;
    return existing;
  }

  const signal: TemporalIntelligenceSignal = {
    id: id("intel", `${guestId}_${input.workflowName}`),
    guestId,
    status: "COMPLETE",
    startedAt,
    completedAt,
    ...input
  };
  state.temporalIntelligenceSignals.unshift(signal);
  return signal;
}

function eligibleStayEvents(state: DemoState, guestId: string): StayEvent[] {
  const consent = state.consentSettings.find((setting) => setting.guestId === guestId);
  return state.stayEvents.filter((event) => {
    if (event.guestId !== guestId || event.sensitivityTag === "never_surface") {
      return false;
    }
    if (event.consentClass === "required" || event.consentClass === "default_on") {
      return true;
    }
    if (event.consentClass === "opt_in") {
      return Boolean(consent?.behavioralCapture || consent?.crossPropertyMemory);
    }
    if (event.consentClass === "opt_in_extra_gate") {
      return Boolean(consent?.behavioralCapture && consent.sensitiveSignals);
    }
    return false;
  });
}

function sourceType(value: string): SourceType {
  if (value === "GUEST_SHARED" || value === "STAFF_OBSERVED" || value === "OPERATIONAL" || value === "APPROVED_PREFERENCE") {
    return value;
  }
  if (value.includes("GUEST")) {
    return "GUEST_SHARED";
  }
  if (value.includes("STAFF")) {
    return "STAFF_OBSERVED";
  }
  return "OPERATIONAL";
}

function propertyName(state: DemoState, propertyId: string): string {
  return state.properties.find((property) => property.id === propertyId)?.name ?? "the property";
}

function getDraft(state: DemoState, draftId: string): OutreachDraft {
  const draft = state.outreachDrafts.find((candidate) => candidate.id === draftId);
  if (!draft) {
    throw new Error(`Draft not found: ${draftId}`);
  }
  return draft;
}

function getOpportunityForDraft(state: DemoState, draft: OutreachDraft): Opportunity {
  const opportunity = state.opportunities.find((candidate) => candidate.id === draft.opportunityId);
  if (!opportunity) {
    throw new Error(`Opportunity not found for draft: ${draft.id}`);
  }
  return opportunity;
}
