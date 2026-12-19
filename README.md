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
   
## Human-in-the-Loop Review Flow
1. `POST /claims/triage` evaluates a claim and marks high/edge cases as `ESCALATE_HUMAN`.
2. In the React dashboard (`web/`), the reviewer enters a note and approves or rejects the claim.
3. `PATCH /claims/:id/review` updates the record to `APPROVED_BY_HUMAN` or `REJECTED_BY_HUMAN` with `reviewerNote` and `reviewedAt` (returns `409` if the claim is not in `ESCALATE_HUMAN`).
   