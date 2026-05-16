import { getGuestBundle } from "@/lib/server/demo-engine";
import { jsonOk } from "@/lib/server/api";
import { getState } from "@/lib/server/store";

export async function GET() {
  const state = getState();
  return jsonOk({
    ok: true,
    aiMode: state.aiMode,
    state,
    hero: getGuestBundle(state, state.heroGuestId),
    bundles: state.guests.map((guest) => getGuestBundle(state, guest.id))
  });
}
