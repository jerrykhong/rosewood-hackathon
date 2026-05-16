import { checkoutGuestWithAi } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateStateAsync } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json()) as { stayId: string; checkedOutAt: string };
    const result = await mutateStateAsync((state) => checkoutGuestWithAi(state, id, body.stayId, body.checkedOutAt));
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
