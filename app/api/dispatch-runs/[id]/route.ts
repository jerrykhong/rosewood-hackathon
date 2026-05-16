import { jsonError, jsonOk, routeParams } from "@/lib/server/api";
import { getState } from "@/lib/server/store";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await routeParams(context.params);
    const state = getState();
    const run = state.dispatchRuns.find((candidate) => candidate.id === id);
    if (!run) {
      throw new Error(`Dispatch run not found: ${id}`);
    }
    return jsonOk({
      run,
      actions: state.dispatchActions.filter((action) => action.dispatchRunId === id)
    });
  } catch (error) {
    return jsonError(error, 404);
  }
}
