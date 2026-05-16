"use client";

import { useEffect, useMemo, useState } from "react";
import { DraftStage } from "@/components/memory-console/draft-stage";
import { EmailModal } from "@/components/memory-console/email-modal";
import { FlowStrip } from "@/components/memory-console/flow-strip";
import { GuestRail } from "@/components/memory-console/guest-rail";
import { Header } from "@/components/memory-console/header";
import { Inspector } from "@/components/memory-console/inspector";
import { Portrait } from "@/components/memory-console/portrait";
import { RoleCards } from "@/components/memory-console/role-cards";
import {
  buildBundle,
  buildDesignGuest,
  busyCopy,
  deriveLiveStage,
  hasDraftForStage,
  hasVoiceForStage,
  isApprovedForStage,
  isDispatchedForStage,
  latestLiveParts,
  refreshState,
  run
} from "@/components/memory-console/state-bridge";
import { useDemoFlow } from "@/components/memory-console/use-demo-flow";
import type { BusyState, DesignStage, FlowActionId } from "@/components/memory-console/types";
import type { DemoState, GuestBundle } from "@/lib/shared/types";

const LIVE_GUEST_ID = "guest_first_timer";
const DEFAULT_GUEST_ID = "guest_first_timer";

export function MemoryConsole({
  initialState,
  initialHero
}: {
  initialState: DemoState;
  initialHero: GuestBundle;
}) {
  void initialHero;
  const [state, setState] = useState<DemoState>(initialState);
  const [selectedId, setSelectedId] = useState(() =>
    initialState.guests.some((guest) => guest.id === DEFAULT_GUEST_ID) ? DEFAULT_GUEST_ID : (initialState.guests[0]?.id ?? LIVE_GUEST_ID)
  );
  const [liveBusy, setLiveBusy] = useState<BusyState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [liveEmailOpen, setLiveEmailOpen] = useState(false);

  const guests = useMemo(() => state.guests.map((guest) => buildDesignGuest(state, guest.id)), [state]);
  const localGuestIds = useMemo(() => state.guests.filter((guest) => guest.id !== LIVE_GUEST_ID).map((guest) => guest.id), [state.guests]);
  const demoFlow = useDemoFlow(localGuestIds);

  const liveBundle = useMemo(() => buildBundle(state, LIVE_GUEST_ID), [state]);
  const liveStageState = useMemo(() => deriveLiveStage(liveBundle), [liveBundle]);
  const selectedBundle = useMemo(() => buildBundle(state, selectedId), [state, selectedId]);
  const selectedGuest = useMemo(() => buildDesignGuest(state, selectedId), [state, selectedId]);
  const liveParts = useMemo(() => latestLiveParts(selectedBundle), [selectedBundle]);
  const selectedLocalFlow = demoFlow.flowFor(selectedId);
  const isLive = selectedId === LIVE_GUEST_ID;
  const stage = isLive ? liveStageState.stage : selectedLocalFlow.stage;
  const blockMode = isLive ? liveStageState.blockMode : selectedLocalFlow.blockMode;
  const busy = liveBusy ?? (isLive ? null : demoFlow.busy);
  const hasDraft = isLive ? hasDraftForStage(stage, liveParts.latestDraft) : ["draft", "voiced", "approved", "dispatched"].includes(stage);
  const approved = isLive ? isApprovedForStage(stage, liveParts.latestDraft) : ["approved", "dispatched"].includes(stage);
  const dispatched = isLive ? isDispatchedForStage(stage, liveParts.latestDispatch) : stage === "dispatched";
  const hasVoice = isLive ? hasVoiceForStage(stage, liveParts.latestVoice) : ["voiced", "approved", "dispatched"].includes(stage);
  const canDraft = isLive ? ["memory", "opportunity"].includes(stage) : ["memory", "opportunity"].includes(stage);
  const emailOpen = isLive ? liveEmailOpen : demoFlow.emailOpen;

  const stages = useMemo<Record<string, DesignStage>>(() => {
    const localStages = Object.fromEntries(Object.entries(demoFlow.flows).map(([guestId, flow]) => [guestId, flow.stage]));
    return {
      ...localStages,
      [LIVE_GUEST_ID]: liveStageState.stage
    };
  }, [demoFlow.flows, liveStageState.stage]);

  useEffect(() => {
    setLiveEmailOpen(false);
    demoFlow.setEmailOpen(false);
  }, [selectedId]);

  async function refresh() {
    await refreshState(setState);
  }

  async function handleReset() {
    await run("reset", () => fetch("/api/demo/seed", { method: "POST" }), refresh, setLiveBusy, setError);
    demoFlow.reset();
    setSelectedId(DEFAULT_GUEST_ID);
  }

  async function onAction(actionId: FlowActionId) {
    if (!isLive) {
      demoFlow.advance(selectedId, actionId, busyCopy(actionId));
      return;
    }

    if (actionId === "checkout") {
      if (!liveParts.checkoutStay) return;
      await run(
        "checkout",
        () =>
          fetch(`/api/guests/${selectedId}/events/checkout`, {
            method: "POST",
            body: JSON.stringify({
              stayId: liveParts.checkoutStay?.id,
              checkedOutAt: new Date().toISOString()
            })
          }),
        refresh,
        setLiveBusy,
        setError
      );
    } else if (actionId === "fast") {
      await run(
        "advance",
        () =>
          fetch(`/api/guests/${selectedId}/workflow/advance-quiet-period`, {
            method: "POST",
            body: JSON.stringify({ days: 45, reason: "relationship_moment_ready" })
          }),
        refresh,
        setLiveBusy,
        setError
      );
    } else if (actionId === "draft") {
      let opportunityId = liveParts.latestOpportunity?.id;
      if (!opportunityId) {
        setLiveBusy({ label: "advance", copy: "Preparing the front-desk handoff..." });
        setError(null);
        try {
          const response = await fetch(`/api/guests/${selectedId}/workflow/advance-quiet-period`, {
            method: "POST",
            body: JSON.stringify({ days: 45, reason: "relationship_moment_ready" })
          });
          const payload = (await response.json().catch(() => ({}))) as { ok?: boolean; error?: string; opportunityId?: string };
          if (!response.ok || payload.ok === false || !payload.opportunityId) {
            throw new Error(payload.error ?? "Opportunity preparation failed");
          }
          opportunityId = payload.opportunityId;
        } catch (caught) {
          setError(caught instanceof Error ? caught.message : "Opportunity preparation failed");
          setLiveBusy(null);
          return;
        }
      }
      await run(
        "draft",
        () =>
          fetch(`/api/opportunities/${opportunityId}/draft`, {
            method: "POST",
            body: JSON.stringify({ tone: "warm_concise", channel: "email" })
          }),
        refresh,
        setLiveBusy,
        setError
      );
    } else if (actionId === "voice") {
      if (!liveParts.latestDraft) return;
      await run(
        "voice",
        () =>
          fetch(`/api/drafts/${liveParts.latestDraft?.id}/voice-brief`, {
            method: "POST",
            body: JSON.stringify({ voice: "staff_brief_default", regenerate: false })
          }),
        refresh,
        setLiveBusy,
        setError
      );
    } else if (actionId === "approve") {
      if (!liveParts.latestDraft) return;
      await run(
        "approve",
        () =>
          fetch(`/api/drafts/${liveParts.latestDraft?.id}/approve`, {
            method: "POST",
            body: JSON.stringify({
              approvedBy: "staff_demo_manager",
              approvalNote: "Appropriate, source-grounded, and guest-safe."
            })
          }),
        refresh,
        setLiveBusy,
        setError
      );
    } else if (actionId === "dispatch") {
      if (!liveParts.latestDraft) return;
      await run(
        "dispatch",
        () =>
          fetch(`/api/drafts/${liveParts.latestDraft?.id}/dispatch`, {
            method: "POST",
            body: JSON.stringify({ requestedBy: "staff_demo_manager" })
          }),
        refresh,
        setLiveBusy,
        setError
      );
    } else if (actionId === "email") {
      await run(
        "email",
        () =>
          fetch(`/api/guests/${selectedId}/recommendation-email`, {
            method: "POST",
            body: JSON.stringify({ trigger: "email_timer_fire" })
          }),
        refresh,
        setLiveBusy,
        setError
      );
      setLiveEmailOpen(true);
    } else if (actionId === "block") {
      await run(
        "block",
        () =>
          fetch(`/api/guests/${selectedId}/privacy/block-demo`, {
            method: "POST"
          }),
        refresh,
        setLiveBusy,
        setError
      );
    }
  }

  return (
    <div className="app">
      <Header aiMode={state.aiMode} onReset={handleReset} resetDisabled={!!busy} />
      <div className="app-body">
        <GuestRail guests={guests} selected={selectedId} onSelect={setSelectedId} stages={stages} />
        <main className="canvas">
          <Portrait guest={selectedGuest} revealBlockedEvents={blockMode} />
          <FlowStrip
            stage={stage}
            busy={busy}
            onAction={onAction}
            hasDraft={hasDraft}
            canDraft={canDraft}
            draftApproved={approved}
            dispatched={dispatched}
          />
          {error && <div className="flow-busy">{error}</div>}
          <DraftStage
            guest={selectedGuest}
            stage={stage}
            blockMode={blockMode}
            hasVoice={hasVoice}
            dispatched={dispatched}
            approved={approved}
          />
          <RoleCards guest={selectedGuest} stage={stage} />
        </main>
        <Inspector guest={selectedGuest} stage={stage} dispatched={dispatched} blockMode={blockMode} />
      </div>
      <EmailModal
        guest={selectedGuest}
        open={emailOpen}
        onClose={() => {
          if (isLive) setLiveEmailOpen(false);
          else demoFlow.setEmailOpen(false);
        }}
      />
    </div>
  );
}
