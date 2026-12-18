# ClaimGuard AI — Hybrid Agentic Triage for Regulated Workflows

ClaimGuard AI is a prototype operational triage API that turns unstructured insurance claim messages into structured data, checks policy records, and routes decisions using **deterministic business rules** and **human-in-the-loop escalation**.

## Why Hybrid (LLM + Deterministic Rules)?
In regulated or financial workflows, letting an LLM directly approve payouts introduces compliance and hallucination risks.
- **LLM (`gemini-3.5-flash-lite` + Zod schema):** Extracts `policyId`, `amount`, `summary`, and `urgency` from unstructured text, with basic prompt-injection resistance and schema guardrails.
- **Deterministic logic (`src/server/tools.ts`):** Validates policy status (`ACTIVE` vs. `EXPIRED`), enforces coverage caps, and escalates amounts above `$500` (`ESCALATE_HUMAN`).

## Evaluation Benchmark (`npm run evals`)
Measured across 5 test scenarios (including high amounts, expired policies, and prompt injection):
- **Accuracy:** 5/5 (100.0%)
- **Average Latency:** ~743ms
- **Total Cost (5 runs):** ~$0.000183 USD

## Quick Start
1. Install dependencies:
   ```bash
   npm install