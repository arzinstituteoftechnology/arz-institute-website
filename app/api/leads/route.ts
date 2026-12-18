import { NextResponse } from "next/server";
import { ensureLeadsTable, getPool, isDbConfigured } from "@/lib/db";

export const runtime = "nodejs";

// Saves a quote-request lead into MySQL.
// If the database env vars are not set yet, returns 503 with
// { configured: false } so the form can fall back to WhatsApp.
export async function POST(req: Request) {
  let body: { name?: string; phone?: string; service?: string; message?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request" }, { status: 400 });
  }

  const name = (body.name || "").trim().slice(0, 120);
  const phone = (body.phone || "").trim().slice(0, 40);
  const service = (body.service || "").trim().slice(0, 120);
  const message = (body.message || "").trim().slice(0, 2000);

  if (!name || !phone || !service) {
    return NextResponse.json(
      { ok: false, error: "Name, phone and service are required" },
      { status: 400 },
    );
  }

  if (!isDbConfigured()) {
    return NextResponse.json(
      { ok: false, configured: false, error: "Database not configured yet" },
      { status: 503 },
    );
  }

  try {
    await ensureLeadsTable();
    await getPool().execute(
      "INSERT INTO leads (name, phone, service, message) VALUES (?, ?, ?, ?)",
      [name, phone, service, message || null],
    );
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[leads] insert failed", err);
    return NextResponse.json(
      { ok: false, error: "Could not save right now" },
      { status: 500 },
    );
  }
}
