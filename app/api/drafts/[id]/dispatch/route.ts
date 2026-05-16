import { dispatchDraft } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateState } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json().catch(() => ({}))) as { requestedBy?: string };
    const result = mutateState((state) => dispatchDraft(state, id, body.requestedBy ?? "staff_demo_manager"));
    return jsonOk({ ok: true, dispatchRunId: result.id, status: result.status });
  } catch (error) {
    return jsonError(error);
  }
}
