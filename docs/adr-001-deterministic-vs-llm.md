# ADR-001: Keep Financial & Eligibility Decisions Deterministic

## Context
ClaimGuard AI processes incoming claims described in unstructured text and maps them to policies and payout/escalation decisions.

## Decision
Use the LLM strictly for **unstructured data extraction** (`policyId`, `amount`, `summary`, `urgency`), and execute eligibility, coverage limits, and human-in-the-loop thresholds in **deterministic TypeScript functions** (`evaluateDeterministicRules`).

## Consequences
- **Pros:** Predictable compliance, zero hallucinated financial approvals, easier unit testing, and clear auditability for regulated workflows.
- **Cons:** Requires explicit rule maintenance when business thresholds change, and misses nuance if a claim text is ambiguous (which safely routes to `ESCALATE_HUMAN`).