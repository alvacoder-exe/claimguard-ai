# ClaimGuard AI — Workflow Specification

## 1. End-to-End Triage Flow
1. **Ingestion (`POST /claims/triage`)**: Receives unstructured claim text (`min 5 chars`), calls `triageClaim()` in `src/server/agent.ts`, and persists a `ClaimRecord` at the front of `CLAIMS_STORE` (`src/server/db.ts`).
2. **Extraction & Policy Lookup**: Extracts structured fields (`policyId`, `amount`, `summary`, `urgency`), tracks token/cost/latency metrics, and queries policy data via `src/server/tools.ts`.
3. **Deterministic Guardrails**: Applies hard business rules before finalizing routing:
   - Missing or non-active policies (`EXPIRED` / `SUSPENDED` / unknown) are rejected or blocked from auto-approval.
   - Claims exceeding `$500` or exceeding coverage limits route to `ESCALATE_HUMAN`.
   - Eligible low-risk claims route to `AUTO_APPROVED`.

## 2. Human-in-the-Loop (HITL) Review Flow
1. **Escalation**: Records with `decision: "ESCALATE_HUMAN"` remain pending manual review in `GET /claims` and surface in the React UI (`web/`).
2. **Resolution (`PATCH /claims/:id/review`)**:
   - Validates payload with Zod: `decision` (`"APPROVED_BY_HUMAN"` | `"REJECTED_BY_HUMAN"`) and `reviewerNote` (`3..300` chars).
   - Returns `400` on invalid payload, `404` if the claim ID does not exist, and `409` if the claim is not currently `ESCALATE_HUMAN`.
   - Updates `decision`, `reason` (`Human review: <note>`), `reviewerNote`, and `reviewedAt` (ISO timestamp).

## 3. Evaluation & CI Checks
- **Offline evals**: `src/evals/dataset.json` and `src/evals/run-evals.ts` validate triage behavior against expected cases.
- **Type safety & CI**: Root `npx tsc --noEmit` (`strict: true`), `web/` typecheck, and GitHub Actions workflow in `.github/workflows/ci.yml`.
