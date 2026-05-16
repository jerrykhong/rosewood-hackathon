import "dotenv/config";
import { NativeConnection, Worker } from "@temporalio/worker";
import * as activities from "./activities";

async function run() {
  const address = process.env.TEMPORAL_ADDRESS ?? "localhost:7233";
  const connection = await NativeConnection.connect({ address });
  const worker = await Worker.create({
    connection,
    namespace: "default",
    taskQueue: "unreasonable-continuity",
    workflowsPath: require.resolve("./workflows"),
    activities
  });

  console.log(`Temporal worker listening on ${address}, task queue unreasonable-continuity.`);
  await worker.run();
}

run().catch((error) => {
  console.error(error);
  process.exit(1);
});
