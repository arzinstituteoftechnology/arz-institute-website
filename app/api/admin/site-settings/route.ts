import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { ensureSettingsTable, getPool, isDbConfigured } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const DEFAULT_HASH =
  "bb1578e30468a2d01599da76959b4a2d60a87b2724cc8c9e6bba7e51ebc8479f";

function authorized(req: Request): boolean {
  const pw = req.headers.get("x-admin-password") || "";
  const hash = createHash("sha256").update(pw).digest("hex");
  return hash === (process.env.ADMIN_PASSWORD_HASH || DEFAULT_HASH);
}

const KEYS = ["founder_name", "founder_title", "founder_bio", "founder_photo"] as const;

export async function POST(req: Request) {
  if (!authorized(req)) {
    return NextResponse.json({ ok: false, error: "Wrong password" }, { status: 401 });
  }
  if (!isDbConfigured()) {
    return NextResponse.json({ ok: false, error: "Database not configured" }, { status: 503 });
  }
  const body = await req.json().catch(() => ({}));
  await ensureSettingsTable();
  for (const key of KEYS) {
    if (!(key in body)) continue;
    let value = body[key];
    if (value === null || value === "") value = null;
    else value = String(value).slice(0, key === "founder_photo" ? 2_000_000 : 2000);
    if (key === "founder_photo" && value && !value.startsWith("data:image/")) {
      return NextResponse.json({ ok: false, error: "Photo format theek nahi" }, { status: 400 });
    }
    await getPool().execute(
      "INSERT INTO site_settings (`key`, value) VALUES (?, ?) ON DUPLICATE KEY UPDATE value = VALUES(value)",
      [key, value],
    );
  }
  return NextResponse.json({ ok: true });
}
