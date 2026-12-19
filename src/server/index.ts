import "dotenv/config";
import express from "express";
import cors from "cors";
import { triageClaim } from "./agent.js";
import { CLAIMS_STORE } from "./db.js";
import { z } from "zod";

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

app.get("/", (_req, res) => {
  res.json({
    service: "ClaimGuard AI API",
    status: "running",
    endpoints: {
      health: "GET /health",
      claims: "GET /claims",
      triage: "POST /claims/triage",
    },
  });
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/claims", (_req, res) => {
  res.json({ claims: CLAIMS_STORE });
});

app.post("/claims/triage", async (req, res) => {
  try {
    const { text } = req.body as { text?: string };
    if (!text || text.trim().length < 5) {
      res.status(400).json({ error: "Claim text is required (min 5 chars)." });
      return;
    }

    const result = await triageClaim(text);

    const record = {
      id: `CLM-${Date.now()}`,
      policyId: result.extracted?.policyId ?? "UNKNOWN",
      amount: result.extracted?.amount ?? 0,
      description: text,
      decision: result.decision,
      reason: result.reason ?? "Processed by ClaimGuard AI",
      createdAt: new Date().toISOString(),
      tokensUsed: result.metrics.totalTokens,
      estimatedCostUsd: result.metrics.estimatedCostUsd,
    };

    CLAIMS_STORE.unshift(record);
    res.json({ record, ...result });
  } catch (error) {
    console.error("Error in /claims/triage:", error);
    res.status(500).json({ error: "Internal server error during claim triage." });
  }
});

const ReviewSchema = z.object({
  decision: z.enum(["APPROVED_BY_HUMAN", "REJECTED_BY_HUMAN"]),
  reviewerNote: z.string().min(3).max(300),
});

app.patch("/claims/:id/review", (req, res) => {
  const { id } = req.params;
  const parsed = ReviewSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: "Invalid review payload.",
      details: parsed.error.flatten(),
    });
  }

  const claim = CLAIMS_STORE.find((c) => c.id === id);

  if (!claim) {
    return res.status(404).json({ error: `Claim ${id} not found.` });
  }

  if (claim.decision !== "ESCALATE_HUMAN") {
    return res.status(409).json({
      error: `Only ESCALATE_HUMAN claims can be reviewed. Current decision: ${claim.decision}`,
    });
  }

  claim.decision = parsed.data.decision;
  claim.reason = `Human review: ${parsed.data.reviewerNote}`;
  claim.reviewedAt = new Date().toISOString();
  claim.reviewerNote = parsed.data.reviewerNote;


  return res.json({
    message: "Claim review recorded.",
    record: claim,
  });
});

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => {
  console.log(`ClaimGuard AI server running on http://localhost:${PORT}`);
});