import "dotenv/config";
import express from "express";
import cors from "cors";
import { triageClaim } from "./agent.js";
import { CLAIMS_STORE } from "./db.js";

const app = express();
app.use(cors());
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
      reason: result.reason,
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

const PORT = process.env.PORT ?? 3001;
app.listen(PORT, () => {
  console.log(`ClaimGuard AI server running on http://localhost:${PORT}`);
});