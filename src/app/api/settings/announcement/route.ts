import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { getAdminSession } from "@/lib/admin-auth";
import {
  DEFAULT_ANNOUNCEMENTS,
  type AnnouncementItem,
} from "@/lib/announcements";

interface SettingRow extends RowDataPacket {
  setting_value: string;
}

export async function GET() {
  if (!isMysqlConfigured()) {
    return NextResponse.json({ items: DEFAULT_ANNOUNCEMENTS });
  }

  try {
    await ensureTables();
    const pool = getPool();
    const [rows] = await pool.query<SettingRow[]>(
      "SELECT setting_value FROM store_settings WHERE setting_key = 'announcement_bar' LIMIT 1"
    );

    if (rows[0]?.setting_value) {
      const parsed = JSON.parse(rows[0].setting_value) as AnnouncementItem[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json({ items: parsed });
      }
    }
    return NextResponse.json({ items: DEFAULT_ANNOUNCEMENTS });
  } catch {
    return NextResponse.json({ items: DEFAULT_ANNOUNCEMENTS });
  }
}

export async function POST(req: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  if (!isMysqlConfigured()) {
    return NextResponse.json(
      { error: "MySQL is not configured." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { items?: AnnouncementItem[] };
    const cleaned = (body.items ?? [])
      .map((it) => ({
        text: (it.text ?? "").trim(),
        cta: (it.cta ?? "").trim(),
        href: (it.href ?? "/shop").trim() || "/shop",
      }))
      .filter((it) => it.text.length > 0);

    if (cleaned.length === 0) {
      return NextResponse.json(
        { error: "At least one announcement line is required." },
        { status: 400 }
      );
    }

    await ensureTables();
    const pool = getPool();
    await pool.query(
      `INSERT INTO store_settings (setting_key, setting_value)
       VALUES ('announcement_bar', ?)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      [JSON.stringify(cleaned)]
    );

    return NextResponse.json({ ok: true, items: cleaned });
  } catch {
    return NextResponse.json(
      { error: "Failed to save announcement." },
      { status: 500 }
    );
  }
}
