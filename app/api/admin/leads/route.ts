import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { ensureLeadsTable, getPool, isDbConfigured } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// SHA-256 of the admin password (password itself is never stored).
// Override by setting ADMIN_PASSWORD_HASH in Vercel env vars.
const DEFAULT_HASH =
  "bb1578e30468a2d01599da76959b4a2d60a87b2724cc8c9e6bba7e51ebc8479f";

function authorized(req: Request): boolean {
  const pw = req.headers.get("x-admin-password") || "";
  const hash = createHash("sha256").update(pw).digest("hex");
  return hash === (process.env.ADMIN_PASSWORD_HASH || DEFAULT_HASH);
}

export async function GET(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  }
  await ensureLeadsTable();
  const [rows] = await getPool().query(
    "SELECT id, name, phone, service, message, created_at FROM leads ORDER BY id DESC LIMIT 500",
  );
  return NextResponse.json({ ok: true, leads: rows });
}

export async function DELETE(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  }
  const url = new URL(req.url);
  const id = Number(url.searchParams.get("id"));
  if (!id) return NextResponse.json({ ok: false }, { status: 400 });
  await getPool().execute("DELETE FROM leads WHERE id = ?", [id]);
  return NextResponse.json({ ok: true });
}
