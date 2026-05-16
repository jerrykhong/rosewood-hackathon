"use client";

import { useEffect, useMemo, useState } from "react";
import type { BusyState, DesignStage, FlowActionId } from "@/components/memory-console/types";

interface LocalFlowState {
  stage: DesignStage;
  blockMode: boolean;
}

const LOCAL_ACTION_STAGE: Partial<Record<FlowActionId, DesignStage>> = {
  checkout: "memory",
  fast: "opportunity",
  draft: "draft",
  voice: "voiced",
  approve: "approved",
  dispatch: "dispatched"
};

export function useDemoFlow(guestIds: string[]) {
  const initialFlows = useMemo(() => createInitialFlows(guestIds), [guestIds]);
  const [flows, setFlows] = useState<Record<string, LocalFlowState>>(initialFlows);
  const [busy, setBusy] = useState<BusyState | null>(null);
  const [emailOpen, setEmailOpen] = useState(false);

  useEffect(() => {
    setFlows((current) => {
      const next = { ...current };
      for (const guestId of guestIds) {
        next[guestId] ??= { stage: "arrived", blockMode: false };
      }
      return next;
    });
  }, [guestIds]);

  function reset() {
    setFlows(createInitialFlows(guestIds));
    setBusy(null);
    setEmailOpen(false);
  }

  function flowFor(guestId: string): LocalFlowState {
    return flows[guestId] ?? { stage: "arrived", blockMode: false };
  }

  function advance(guestId: string, actionId: FlowActionId, copy: string) {
    if (actionId === "email") {
      setEmailOpen(true);
      return;
    }

    if (actionId === "block") {
      setFlows((current) => ({
        ...current,
        [guestId]: {
          ...flowFor(guestId),
          blockMode: !flowFor(guestId).blockMode
        }
      }));
      return;
    }

    const nextStage = LOCAL_ACTION_STAGE[actionId];
    if (!nextStage) return;

    setBusy({ label: actionId, copy });
    window.setTimeout(() => {
      setFlows((current) => ({
        ...current,
        [guestId]: {
          ...current[guestId],
          stage: nextStage,
          blockMode: current[guestId]?.blockMode ?? false
        }
      }));
      setBusy(null);
    }, 1400);
  }

  return { flows, busy, emailOpen, setEmailOpen, reset, flowFor, advance };
}

function createInitialFlows(guestIds: string[]): Record<string, LocalFlowState> {
  return Object.fromEntries(guestIds.map((guestId) => [guestId, { stage: "arrived" as const, blockMode: false }]));
}
