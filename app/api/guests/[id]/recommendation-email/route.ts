import { generateRecommendationEmail } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateStateAsync } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json().catch(() => ({}))) as { trigger?: string; staffNote?: string };
    const result = await mutateStateAsync((state) =>
      generateRecommendationEmail(state, id, body.trigger ?? "email_timer_fire", body.staffNote)
    );
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
