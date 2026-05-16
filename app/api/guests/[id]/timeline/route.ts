import { getGuestBundle } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { getState } from "@/lib/server/store";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const bundle = getGuestBundle(getState(), id);
    return jsonOk({
      guestId: id,
      events: bundle.timeline
    });
  } catch (error) {
    return jsonError(error, 404);
  }
}
