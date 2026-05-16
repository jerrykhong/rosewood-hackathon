import { runDiscretionBlockDemo } from "@/lib/server/demo-engine";
import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { mutateStateAsync } from "@/lib/server/store";

export async function POST(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const result = await mutateStateAsync((state) => runDiscretionBlockDemo(state, id));
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
