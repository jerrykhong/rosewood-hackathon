"use client";

import type { Dispatch, SetStateAction } from "react";
import { DESIGN_OVERLAYS } from "@/lib/shared/design-overlay";
import type {
  DemoState,
  DispatchRun,
  GuestBundle,
  Memory,
  Opportunity,
  OutreachDraft,
  RecommendationEmail,
  RoleCard,
  VoiceBrief
} from "@/lib/shared/types";
import type {
  BusyState,
  DesignDraft,
  DesignEmail,
  DesignGuest,
  DesignMemory,
  DesignOpportunity,
  DesignRoleCard,
  DesignStage,
  DesignVoice
} from "@/components/memory-console/types";

interface StateResponse {
  ok: true;
  aiMode: DemoState["aiMode"];
  state: DemoState;
  hero: GuestBundle;
  bundles: GuestBundle[];
}

export async function refreshState(setState: Dispatch<SetStateAction<DemoState>>) {
  const response = await fetch("/api/demo/state", { cache: "no-store" });
  const payload = (await response.json()) as StateResponse;
  setState(payload.state);
}

export async function run(
  label: string,
  request: () => Promise<Response>,
  refresh: () => Promise<void>,
  setBusy: Dispatch<SetStateAction<BusyState | null>>,
  setError: Dispatch<SetStateAction<string | null>>
) {
  setBusy({ label, copy: busyCopy(label) });
  setError(null);
  try {
    const response = await request();
    const payload = await response.json().catch(() => ({}));
    if (!response.ok || payload.ok === false) {
      throw new Error(payload.error ?? `${label} failed`);
    }
    await refresh();
  } catch (caught) {
    setError(caught instanceof Error ? caught.message : `${label} failed`);
  } finally {
    setBusy(null);
  }
}

export function buildBundle(state: DemoState, guestId: string): GuestBundle {
  const guest = state.guests.find((candidate) => candidate.id === guestId) ?? state.guests[0];
  const stays = state.stays.filter((stay) => stay.guestId === guest.id);
  const stayIds = new Set(stays.map((stay) => stay.id));
  const opportunities = state.opportunities.filter((opportunity) => opportunity.guestId === guest.id);
  const opportunityIds = new Set(opportunities.map((opportunity) => opportunity.id));
  const drafts = state.outreachDrafts.filter((draft) => opportunityIds.has(draft.opportunityId)).reverse();
  const draftIds = new Set(drafts.map((draft) => draft.id));
  const dispatchRuns = state.dispatchRuns.filter((dispatchRun) => draftIds.has(dispatchRun.draftId)).reverse();
  const dispatchRunIds = new Set(dispatchRuns.map((dispatchRun) => dispatchRun.id));

  return {
    guest,
    consent: state.consentSettings.find((setting) => setting.guestId === guest.id),
    stays,
    notes: state.stayNotes.filter((note) => stayIds.has(note.stayId)),
    stayEvents: state.stayEvents.filter((event) => event.guestId === guest.id),
    memories: state.memories.filter((memory) => memory.guestId === guest.id),
    serviceConstraints: state.serviceConstraints.filter((constraint) => constraint.guestId === guest.id),
    opportunities: opportunities.reverse(),
    livingProfile: state.livingProfiles.find((profile) => profile.guestId === guest.id),
    recommendedProperties: state.recommendedProperties.filter((recommendation) => recommendation.guestId === guest.id),
    recommendationEmails: state.recommendationEmails.filter((email) => email.guestId === guest.id),
    drafts,
    voiceBriefs: state.voiceBriefs.filter((brief) => draftIds.has(brief.draftId)).reverse(),
    roleCards: state.roleCards.filter((card) => draftIds.has(card.draftId)),
    dispatchRuns,
    dispatchActions: state.dispatchActions.filter((action) => dispatchRunIds.has(action.dispatchRunId)),
    feedbackSignals: state.memoryFeedbackSignals.filter((signal) => signal.guestId === guest.id),
    intelligenceSignals: state.temporalIntelligenceSignals.filter((signal) => signal.guestId === guest.id),
    timeline: state.timelineEvents.filter((event) => event.guestId === guest.id),
    workflow: state.workflowRuns.find((workflowRun) => workflowRun.guestId === guest.id)
  };
}

export function deriveLiveStage(bundle: GuestBundle): { stage: DesignStage; blockMode: boolean } {
  const latestDraft = bundle.drafts[0];
  const latestOpportunity = bundle.opportunities[0];
  const latestVoice = bundle.voiceBriefs[0];
  const latestDispatch = bundle.dispatchRuns[0];
  const blockMode = !!bundle.timeline.find((event) => event.type === "DISCRETION_BLOCKED");

  if (latestDispatch?.status === "COMPLETE") return { stage: "dispatched", blockMode };
  if (latestDraft?.approvalState === "APPROVED") return { stage: "approved", blockMode };
  if (latestVoice) return { stage: "voiced", blockMode };
  if (latestDraft) return { stage: "draft", blockMode };
  if (latestOpportunity) return { stage: "opportunity", blockMode };
  if (bundle.memories.length > 0) return { stage: "memory", blockMode };
  return { stage: "arrived", blockMode };
}

export function buildDesignGuest(state: DemoState, guestId: string): DesignGuest {
  const bundle = buildBundle(state, guestId);
  const overlay = DESIGN_OVERLAYS[guestId] ?? DESIGN_OVERLAYS.guest_first_timer;
  const base: DesignGuest = {
    ...overlay,
    id: bundle.guest.id,
    name: bundle.guest.displayName,
    segment: bundle.guest.segment,
    homeMarket: bundle.guest.homeMarket,
    summary: bundle.guest.summary
  };

  if (guestId !== "guest_jazz_design") {
    return base;
  }

  return {
    ...base,
    memories: buildLiveMemories(bundle.memories),
    rejectedInferences: buildLiveRejectedInferences(bundle),
    opportunity: buildLiveOpportunity(bundle.opportunities[0], base.opportunity, state),
    draft: buildLiveDraft(bundle.drafts[0], base.draft),
    roleCards: buildLiveRoleCards(bundle.roleCards),
    voice: buildLiveVoice(bundle.voiceBriefs[0], base.voice),
    email: buildLiveEmail(bundle.recommendationEmails[0], base.email, state)
  };
}

export function latestLiveParts(bundle: GuestBundle) {
  return {
    checkoutStay: bundle.stays.find((stay) => stay.status === "IN_HOUSE") ?? bundle.stays[0],
    latestOpportunity: bundle.opportunities[0],
    latestDraft: bundle.drafts[0],
    latestVoice: bundle.voiceBriefs[0],
    latestDispatch: bundle.dispatchRuns[0],
    latestEmail: bundle.recommendationEmails[0]
  };
}

export function hasDraftForStage(stage: DesignStage, latestDraft?: OutreachDraft) {
  return !!latestDraft || ["draft", "voiced", "approved", "dispatched"].includes(stage);
}

export function isApprovedForStage(stage: DesignStage, latestDraft?: OutreachDraft) {
  return latestDraft?.approvalState === "APPROVED" || ["approved", "dispatched"].includes(stage);
}

export function isDispatchedForStage(stage: DesignStage, latestDispatch?: DispatchRun) {
  return latestDispatch?.status === "COMPLETE" || stage === "dispatched";
}

export function hasVoiceForStage(stage: DesignStage, latestVoice?: VoiceBrief) {
  return !!latestVoice || ["voiced", "approved", "dispatched"].includes(stage);
}

export function stageLabel(stage: DesignStage) {
  if (stage === "arrived") return "Departed";
  if (stage === "memory") return "Notes on file";
  if (stage === "opportunity") return "A moment to consider";
  if (stage === "draft") return "On the desk";
  if (stage === "voiced") return "Briefed";
  if (stage === "approved") return "Cleared";
  if (stage === "dispatched") return "With the team";
  return stage;
}

export function sensitivityClass(value: string) {
  if (value === "operational") return "bg-moss";
  if (value === "personalized") return "bg-brass";
  if (value === "sensitive") return "bg-wine";
  return "bg-linen/40";
}

export function eventSummary(payload: Record<string, unknown>) {
  const value =
    payload.quoteSummary ??
    payload.request ??
    payload.purpose ??
    payload.selection ??
    payload.modification ??
    payload.messageType ??
    payload.compliment ??
    payload.rejectedInference ??
    payload.property ??
    "Profile event";
  return String(value);
}

export function formatStatus(value: string) {
  return value
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function busyCopy(label: string) {
  if (label === "checkout") return "Extracting relationship memory...";
  if (label === "draft") return "Composing source-grounded outreach...";
  if (label === "block") return "Running discretion check...";
  if (label === "voice") return "Drafting staff brief script...";
  if (label === "email") return "Composing 3-6 month recommendation email...";
  return `Running ${label}...`;
}

function buildLiveMemories(memories: Memory[]): DesignMemory[] {
  return memories.map((memory) => ({
    text: memory.summary,
    source: formatStatus(memory.sourceType),
    confidence: memory.confidence
  }));
}

function buildLiveRejectedInferences(bundle: GuestBundle): string[] {
  return bundle.timeline
    .filter((event) => event.type === "INFERENCE_REJECTED")
    .map((event) => event.summary);
}

function buildLiveOpportunity(
  opportunity: Opportunity | undefined,
  fallback: DesignOpportunity,
  state: DemoState
): DesignOpportunity {
  if (!opportunity) return fallback;
  return {
    property: propertyName(state, opportunity.propertyId) ?? fallback.property,
    moment: fallback.moment,
    why: opportunity.whyThisGuest,
    reason: opportunity.whyNow
  };
}

function buildLiveDraft(draft: OutreachDraft | undefined, fallback: DesignDraft): DesignDraft {
  if (!draft) return fallback;
  return {
    subject: draft.subject,
    body: draft.body,
    tone: fallback.tone,
    channel: formatStatus(draft.channel),
    privacyVerdict: draft.privacyState,
    privacyNotes: draft.privacyNotes || draft.discretionRisk
  };
}

function buildLiveRoleCards(roleCards: RoleCard[]): DesignRoleCard[] {
  return roleCards.map((card) => ({
    role: card.role === "Chef/F&B" ? "Chef / F&B" : card.role,
    know: card.know,
    do: card.do,
    doNot: card.doNot,
    critical: card.critical,
    source: card.source
  }));
}

function buildLiveVoice(voice: VoiceBrief | undefined, fallback: DesignVoice): DesignVoice {
  if (!voice) return fallback;
  return {
    script: voice.script,
    duration: fallback.duration
  };
}

function buildLiveEmail(email: RecommendationEmail | undefined, fallback: DesignEmail, state: DemoState): DesignEmail {
  if (!email) return fallback;
  return {
    subject: email.subject,
    body: email.body,
    itinerary: email.itinerary,
    property: email.recommendedPropertyIds.map((propertyId) => propertyName(state, propertyId)).filter(Boolean).join(" · ") || fallback.property
  };
}

function propertyName(state: DemoState, propertyId: string) {
  return state.properties.find((property) => property.id === propertyId)?.name;
}
