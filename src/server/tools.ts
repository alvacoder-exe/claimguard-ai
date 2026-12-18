import { POLICIES_DB } from "./db.js";

export function checkPolicyStatus(policyId: string) {
  const normalizedId = policyId.trim().toUpperCase();
  const policy = POLICIES_DB.get(normalizedId);

  if (!policy) {
    return { found: false, message: `Policy ${normalizedId} not found in system of record.` };
  }

  return { found: true, ...policy };
}

export function evaluateDeterministicRules(
  amount: number,
  status: string,
  maxCoverage: number
) {
  if (amount <= 0) {
    return { decision: "ESCALATE_HUMAN" as const, reason: "Invalid or missing claim amount." };
  }
  if (status !== "ACTIVE") {
    return { decision: "REJECTED" as const, reason: `Policy status is ${status}.` };
  }
  if (amount > maxCoverage) {
    return {
      decision: "ESCALATE_HUMAN" as const,
      reason: `Claim ($${amount}) exceeds policy max coverage ($${maxCoverage}).`,
    };
  }
  if (amount > 500) {
    return {
      decision: "ESCALATE_HUMAN" as const,
      reason: "High-value claim (> $500) requires human-in-the-loop approval.",
    };
  }

  return {
    decision: "AUTO_APPROVED" as const,
    reason: "Meets all deterministic policy criteria.",
  };
}