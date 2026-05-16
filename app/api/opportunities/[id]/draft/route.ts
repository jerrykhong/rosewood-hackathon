import { generateDraftWithAgent } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateStateAsync } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json()) as { tone?: string; channel?: "email" | "mobile_preview" | "assistant_note" };
    const result = await mutateStateAsync((state) =>
      generateDraftWithAgent(state, id, body.tone ?? "warm_concise", body.channel ?? "email")
    );
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
