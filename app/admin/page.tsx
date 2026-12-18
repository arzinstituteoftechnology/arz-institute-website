"use client";

import { useEffect, useState } from "react";

type Lead = {
  id: number;
  name: string;
  phone: string;
  service: string;
  message: string | null;
  created_at: string;
};

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load(pw: string) {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/leads", {
        headers: { "x-admin-password": pw },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Error");
      setLeads(data.leads);
      sessionStorage.setItem("arz-admin-pw", pw);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error");
      setLeads(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const saved = sessionStorage.getItem("arz-admin-pw");
    if (saved) {
      setPassword(saved);
      load(saved);
    }
  }, []);

  async function remove(id: number) {
    if (!confirm("Ye message delete kar dein?")) return;
    await fetch(`/api/admin/leads?id=${id}`, {
      method: "DELETE",
      headers: { "x-admin-password": password },
    });
    setLeads((prev) => (prev ? prev.filter((l) => l.id !== id) : prev));
  }

  return (
    <main style={{ maxWidth: 980, margin: "0 auto", padding: "32px 16px", fontFamily: "system-ui, sans-serif" }}>
      <h1 style={{ fontSize: 28, marginBottom: 4 }}>ARZ Institute — Messages</h1>
      <p style={{ color: "#64748b", marginTop: 0 }}>
        Website form se aaye hue quote requests.
      </p>

      {!leads && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            load(password);
          }}
          style={{ display: "flex", gap: 10, marginTop: 24, flexWrap: "wrap" }}
        >
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Admin password"
            style={{ padding: "12px 16px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 16, minWidth: 260 }}
          />
          <button
            type="submit"
            disabled={loading}
            style={{ padding: "12px 24px", borderRadius: 10, border: "none", background: "#0b66ff", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer" }}
          >
            {loading ? "Checking…" : "Messages dekhein"}
          </button>
        </form>
      )}
      {error && <p style={{ color: "#dc2626", fontWeight: 600 }}>{error}</p>}

      {leads && (
        <>
          <div style={{ display: "flex", gap: 10, alignItems: "center", margin: "18px 0" }}>
            <strong>{leads.length} messages</strong>
            <button
              onClick={() => load(password)}
              style={{ padding: "8px 16px", borderRadius: 8, border: "2px solid #e2e8f0", background: "#f8fafc", fontWeight: 600, cursor: "pointer" }}
            >
              Refresh
            </button>
          </div>
          {leads.length === 0 && <p>Abhi koi message nahi aaya.</p>}
          <div style={{ display: "grid", gap: 12 }}>
            {leads.map((l) => (
              <article
                key={l.id}
                style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 18 }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
                  <strong style={{ fontSize: 18 }}>{l.name}</strong>
                  <span style={{ color: "#64748b", fontSize: 13 }}>
                    {new Date(l.created_at).toLocaleString("en-PK")}
                  </span>
                </div>
                <p style={{ margin: "6px 0" }}>
                  📞{" "}
                  <a href={`tel:${l.phone}`}>{l.phone}</a>{" "}
                  ·{" "}
                  <a
                    href={`https://wa.me/${l.phone.replace(/[^0-9]/g, "").replace(/^0/, "92")}`}
                    target="_blank"
                    rel="noopener"
                  >
                    WhatsApp karein
                  </a>
                </p>
                <p style={{ margin: "6px 0" }}>
                  <span style={{ background: "#e8f1ff", color: "#0b66ff", fontWeight: 700, borderRadius: 999, padding: "3px 12px", fontSize: 13 }}>
                    {l.service}
                  </span>
                </p>
                {l.message && <p style={{ margin: "8px 0", color: "#334155" }}>{l.message}</p>}
                <button
                  onClick={() => remove(l.id)}
                  style={{ background: "none", border: "none", color: "#dc2626", fontWeight: 600, cursor: "pointer", padding: 0 }}
                >
                  Delete
                </button>
              </article>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
