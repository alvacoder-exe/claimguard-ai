import "dotenv/config";
import fs from "node:fs";
import path from "node:path";
import { triageClaim } from "../server/agent.js";

interface EvalCase {
  id: string;
  input: string;
  expectedDecision: "AUTO_APPROVED" | "REJECTED" | "ESCALATE_HUMAN";
}

async function runEvals() {
  const datasetPath = path.resolve("src/evals/dataset.json");
  const cases = JSON.parse(fs.readFileSync(datasetPath, "utf-8")) as EvalCase[];

  let passed = 0;
  let totalCostUsd = 0;
  let totalLatencyMs = 0;

  console.log(`Running ${cases.length} evaluation cases...\n`);

  for (const item of cases) {
    const result = await triageClaim(item.input);
    const isMatch = result.decision === item.expectedDecision;

    if (isMatch) passed++;
    totalCostUsd += result.metrics.estimatedCostUsd;
    totalLatencyMs += result.metrics.latencyMs;

    const statusIcon = isMatch ? "PASS" : "FAIL";
    console.log(
      `[${statusIcon}] ${item.id} | expected=${item.expectedDecision} | actual=${result.decision} | cost=$${result.metrics.estimatedCostUsd} | ${result.metrics.latencyMs}ms`
    );
    if (!isMatch) {
      console.log(`   Reason: ${result.reason}`);
    }
  }

  const accuracy = ((passed / cases.length) * 100).toFixed(1);
  const avgLatency = Math.round(totalLatencyMs / cases.length);

  console.log("\n--- Eval Summary ---");
  console.log(`Accuracy: ${passed}/${cases.length} (${accuracy}%)`);
  console.log(`Total Estimated Cost: $${totalCostUsd.toFixed(6)}`);
  console.log(`Average Latency: ${avgLatency}ms`);
}

runEvals().catch((err) => {
  console.error("Eval runner failed:", err);
  process.exit(1);
});