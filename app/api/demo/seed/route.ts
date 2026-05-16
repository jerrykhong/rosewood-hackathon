import { resetState } from "@/lib/server/store";
import { jsonOk } from "@/lib/server/api";

export async function POST() {
  const state = resetState();
  return jsonOk({
    ok: true,
    guestIds: state.guests.map((guest) => guest.id),
    heroGuestId: state.heroGuestId
  });
}
