import { advanceQuietPeriod } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateState } from "@/lib/server/store";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const body = (await request.json()) as { days: number; reason: string };
    const result = mutateState((state) => advanceQuietPeriod(state, id, body.days, body.reason));
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
