import { approveDraft } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateState } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json()) as { approvedBy?: string; approvalNote?: string };
    const result = mutateState((state) =>
      approveDraft(state, id, body.approvedBy ?? "staff_demo_manager", body.approvalNote ?? "Approved for demo.")
    );
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
