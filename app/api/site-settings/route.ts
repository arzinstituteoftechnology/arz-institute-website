import { NextResponse } from "next/server";
import { ensureSettingsTable, getPool, isDbConfigured } from "@/lib/db";
import { FOUNDER_DEFAULTS } from "@/lib/founder";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const settings = { ...FOUNDER_DEFAULTS };
  if (isDbConfigured()) {
    try {
      await ensureSettingsTable();
      const [rows] = await getPool().query(
        "SELECT `key`, value FROM site_settings WHERE `key` IN ('founder_name','founder_title','founder_bio','founder_photo')",
      );
      for (const r of rows as { key: string; value: string | null }[]) {
        if (r.value) (settings as Record<string, string | null>)[r.key] = r.value;
      }
    } catch {
      // fall back to defaults
    }
  }
  return NextResponse.json({ ok: true, settings });
}
