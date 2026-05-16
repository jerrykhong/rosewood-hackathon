import { HotelPortal } from "@/components/hotel-portal";
import { getGuestBundle } from "@/lib/server/demo-engine";
import { getState } from "@/lib/server/store";

export default function PortalPage() {
  const state = getState();
  return <HotelPortal initialState={state} initialHero={getGuestBundle(state, state.heroGuestId)} />;
}
