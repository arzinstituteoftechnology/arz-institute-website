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
  const [fName, setFName] = useState("");
  const [fTitle, setFTitle] = useState("");
  const [fBio, setFBio] = useState("");
  const [fPhoto, setFPhoto] = useState<string | null>(null);
  const [fMsg, setFMsg] = useState("");
  const [fSaving, setFSaving] = useState(false);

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
      loadFounder();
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

  async function loadFounder() {
    try {
      const res = await fetch("/api/site-settings");
      const data = await res.json();
      if (data.ok) {
        setFName(data.settings.founder_name || "");
        setFTitle(data.settings.founder_title || "");
        setFBio(data.settings.founder_bio || "");
        setFPhoto(data.settings.founder_photo || null);
      }
    } catch {}
  }

  function onPhoto(file: File) {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 600 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
      setFPhoto(canvas.toDataURL("image/jpeg", 0.85));
      URL.revokeObjectURL(img.src);
    };
    img.src = URL.createObjectURL(file);
  }

  async function saveFounder() {
    setFSaving(true);
    setFMsg("");
    try {
      const res = await fetch("/api/admin/site-settings", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-admin-password": password },
        body: JSON.stringify({
          founder_name: fName,
          founder_title: fTitle,
          founder_bio: fBio,
          founder_photo: fPhoto,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Save nahi hua");
      setFMsg("✅ Save ho gaya — website par update nazar aayega.");
    } catch (e) {
      setFMsg("❌ " + (e instanceof Error ? e.message : "Error"));
    } finally {
      setFSaving(false);
    }
  }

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
          <section style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 20, margin: "18px 0" }}>
            <h2 style={{ fontSize: 20, marginTop: 0 }}>Founder / Website</h2>
            <p style={{ color: "#64748b" }}>Homepage ke founder section ki picture aur details yahan se change karein.</p>
            <div style={{ display: "flex", gap: 16, alignItems: "center", flexWrap: "wrap", marginBottom: 14 }}>
              {fPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={fPhoto} alt="Founder" style={{ width: 96, height: 96, borderRadius: "50%", objectFit: "cover", border: "3px solid #0b66ff" }} />
              ) : (
                <div style={{ width: 96, height: 96, borderRadius: "50%", background: "linear-gradient(140deg,#0b66ff,#38bdf8)", color: "#fff", fontSize: 30, fontWeight: 800, display: "flex", alignItems: "center", justifyContent: "center" }}>ZA</div>
              )}
              <label style={{ padding: "10px 18px", borderRadius: 10, border: "2px solid #e2e8f0", background: "#f8fafc", fontWeight: 700, cursor: "pointer" }}>
                Picture choose karein
                <input type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && onPhoto(e.target.files[0])} />
              </label>
              {fPhoto && (
                <button onClick={() => setFPhoto(null)} style={{ background: "none", border: "none", color: "#dc2626", fontWeight: 600, cursor: "pointer" }}>
                  Picture hata dein
                </button>
              )}
            </div>
            <div style={{ display: "grid", gap: 12 }}>
              <input value={fName} onChange={(e) => setFName(e.target.value)} placeholder="Naam" style={{ padding: "12px 16px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 16 }} />
              <input value={fTitle} onChange={(e) => setFTitle(e.target.value)} placeholder="Title (masalan Founder, ARZ Institute of Technology)" style={{ padding: "12px 16px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 16 }} />
              <textarea value={fBio} onChange={(e) => setFBio(e.target.value)} placeholder="Bio / details" rows={4} style={{ padding: "12px 16px", borderRadius: 10, border: "2px solid #e2e8f0", fontSize: 16, fontFamily: "inherit" }} />
              <button onClick={saveFounder} disabled={fSaving} style={{ padding: "12px 24px", borderRadius: 10, border: "none", background: "#0b66ff", color: "#fff", fontWeight: 700, fontSize: 16, cursor: "pointer", justifySelf: "start" }}>
                {fSaving ? "Save ho raha hai…" : "Save karein"}
              </button>
              {fMsg && <p style={{ fontWeight: 600, margin: 0 }}>{fMsg}</p>}
            </div>
          </section>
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
