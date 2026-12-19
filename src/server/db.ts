export interface Policy {
  id: string;
  client: string;
  status: "ACTIVE" | "EXPIRED" | "SUSPENDED";
  maxCoverage: number;
  category: "home" | "auto" | "health";
}

export type ClaimDecision =
  | "AUTO_APPROVED"
  | "ESCALATE_HUMAN"
  | "REJECTED"
  | "APPROVED_BY_HUMAN"
  | "REJECTED_BY_HUMAN";

export interface ClaimRecord {
  id: string;
  policyId: string;
  amount: number;
  description: string;
  decision: ClaimDecision;
  reason: string;
  createdAt: string;
  reviewedAt?: string;
  reviewerNote?: string;
  tokensUsed?: number;
  estimatedCostUsd?: number;
}

export const POLICIES_DB = new Map<string, Policy>([
  ["POL-101", { id: "POL-101", client: "Juan Pérez", status: "ACTIVE", maxCoverage: 500, category: "home" }],
  ["POL-102", { id: "POL-102", client: "María Gómez", status: "EXPIRED", maxCoverage: 1000, category: "auto" }],
  ["POL-103", { id: "POL-103", client: "Carlos Ruiz", status: "ACTIVE", maxCoverage: 2000, category: "health" }],
]);

export const CLAIMS_STORE: ClaimRecord[] = [];