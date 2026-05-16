import { updateConsent } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateState } from "@/lib/server/store";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = await request.json();
    const result = mutateState((state) => updateConsent(state, id, body));
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
