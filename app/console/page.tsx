import { MemoryConsole } from "@/components/memory-console";
import { getGuestBundle } from "@/lib/server/demo-engine";
import { getState } from "@/lib/server/store";

export default function ConsolePage() {
  const state = getState();
  return <MemoryConsole initialState={state} initialHero={getGuestBundle(state, state.heroGuestId)} />;
}
