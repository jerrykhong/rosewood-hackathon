import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import type { DemoState } from "@/lib/shared/types";
import { createSeedState } from "@/lib/server/seed-data";

const dataDir = path.join(process.cwd(), ".data");
const dataPath = path.join(dataDir, "unreasonable-continuity.json");
let mutationQueue: Promise<void> = Promise.resolve();

function ensureDataDir() {
  if (!existsSync(dataDir)) {
    mkdirSync(dataDir, { recursive: true });
  }
}

export function resetState(): DemoState {
  const state = createSeedState();
  saveState(state);
  return state;
}

export function getState(): DemoState {
  ensureDataDir();
  if (!existsSync(dataPath)) {
    return resetState();
  }

  return normalizeState(JSON.parse(readFileSync(dataPath, "utf8")) as DemoState);
}

export function saveState(state: DemoState): DemoState {
  ensureDataDir();
  writeFileSync(dataPath, JSON.stringify(state, null, 2));
  return state;
}

export function mutateState<T>(mutator: (state: DemoState) => T): T {
  const state = getState();
  const result = mutator(state);
  saveState(state);
  return result;
}

export function mutateStateAsync<T>(mutator: (state: DemoState) => Promise<T> | T): Promise<T> {
  const run = mutationQueue.then(async () => {
    const state = getState();
    const result = await mutator(state);
    saveState(state);
    return result;
  });
  mutationQueue = run.then(
    () => undefined,
    () => undefined
  );
  return run;
}

function normalizeState(state: DemoState): DemoState {
  if (
    !state.guests?.some((guest) => guest.id === "guest_first_timer") ||
    state.guests.find((guest) => guest.id === "guest_first_timer")?.displayName !== "Sarah Smith" ||
    state.heroGuestId !== "guest_first_timer" ||
    !state.stays?.some((stay) => stay.id === "stay_sarah_hk_2026_05" && stay.purpose === "Birthday stay") ||
    !state.stayEvents?.some((event) => event.id === "event_prearrival_birthday") ||
    !state.stayEvents?.some((event) => event.id === "event_arrival_language" && event.payload?.roomNumber === "4101")
  ) {
    return resetState();
  }

  state.aiMode = process.env.ANTHROPIC_API_KEY ? "live" : state.aiMode ?? "demo";
  state.stayEvents ??= [];
  state.livingProfiles ??= [];
  state.recommendedProperties ??= [];
  state.recommendationEmails ??= [];

  for (const consent of state.consentSettings ?? []) {
    consent.behavioralCapture ??= true;
    consent.crossPropertyMemory ??= true;
    consent.sensitiveSignals ??= false;
  }

  return state;
}
