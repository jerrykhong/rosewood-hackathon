import { generateVoiceBrief } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateState } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json()) as { voice?: string; regenerate?: boolean };
    const result = mutateState((state) =>
      generateVoiceBrief(state, id, body.voice ?? "staff_brief_default", body.regenerate ?? false)
    );
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
