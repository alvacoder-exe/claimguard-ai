import { useEffect, useState } from "react";

type Decision =
  | "AUTO_APPROVED"
  | "REJECTED"
  | "ESCALATE_HUMAN"
  | "APPROVED_BY_HUMAN"
  | "REJECTED_BY_HUMAN";

interface ClaimRecord {
  id: string;
  policyId: string;
  amount: number;
  description: string;
  decision: Decision;
  reason: string;
  createdAt: string;
  reviewedAt?: string;
  tokensUsed?: number;
  estimatedCostUsd?: number;
}

const API_URL = "http://localhost:3001";

export function App() {
  const [text, setText] = useState(
    "Hola, bajo la póliza POL-102 se rompió el techo y el arreglo sale 950."
  );
  const [claims, setClaims] = useState<ClaimRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notes, setNotes] = useState<Record<string, string>>({});

  async function loadClaims() {
    try {
      const res = await fetch(`${API_URL}/claims`);
      if (!res.ok) return;
      const data = await res.json();
      setClaims(Array.isArray(data) ? data : data.claims ?? []);
    } catch {
      // Si todavía no existe GET /claims, no rompe la vista
    }
  }

  useEffect(() => {
    loadClaims();
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`${API_URL}/claims/triage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error en el triaje");

      if (data.record) {
        setClaims((prev) => [data.record, ...prev]);
      } else {
        await loadClaims();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  async function handleReview(
    id: string,
    decision: "APPROVED_BY_HUMAN" | "REJECTED_BY_HUMAN"
  ) {
    const reviewerNote = (notes[id] || "").trim() || "Revisado en consola FDE";
    const res = await fetch(`${API_URL}/claims/${id}/review`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision, reviewerNote }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "No se pudo registrar la revisión");
      return;
    }
    setClaims((prev) =>
      prev.map((c) => (c.id === id ? data.record : c))
    );
  }

  return (
    <main style={{ maxWidth: 920, margin: "2rem auto", fontFamily: "system-ui" }}>
      <h1>ClaimGuard AI — Triage & Human Review</h1>

      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 12, marginBottom: 24 }}>
        <textarea
          rows={3}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Describí el reclamo..."
        />
        <button type="submit" disabled={loading}>
          {loading ? "Analizando..." : "Enviar a triaje"}
        </button>
      </form>

      {error && <p style={{ color: "crimson" }}>{error}</p>}

      <section style={{ display: "grid", gap: 12 }}>
        {claims.map((claim) => (
          <article
            key={claim.id}
            style={{ border: "1px solid #ccc", borderRadius: 8, padding: 14 }}
          >
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <strong>{claim.id}</strong>
              <span>{claim.decision}</span>
            </div>
            <p>
              Póliza: <strong>{claim.policyId}</strong> · Monto: <strong>${claim.amount}</strong>
            </p>
            <p>{claim.reason}</p>

            {claim.decision === "ESCALATE_HUMAN" && (
              <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
                <input
                  type="text"
                  placeholder="Nota del revisor..."
                  value={notes[claim.id] ?? ""}
                  onChange={(e) =>
                    setNotes((prev) => ({ ...prev, [claim.id]: e.target.value }))
                  }
                  style={{ flex: 1 }}
                />
                <button onClick={() => handleReview(claim.id, "APPROVED_BY_HUMAN")}>
                  Aprobar
                </button>
                <button onClick={() => handleReview(claim.id, "REJECTED_BY_HUMAN")}>
                  Rechazar
                </button>
              </div>
            )}
          </article>
        ))}
      </section>
    </main>
  );
}

export default App;