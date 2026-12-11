import { NextResponse } from "next/server";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";

const ALLOWED_CLIENT_EVENTS = new Set([
  "ViewContent",
  "AddToCart",
  "InitiateCheckout",
]);

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as {
      eventName?: string;
      productId?: string;
      productSlug?: string;
      variantId?: string;
      value?: number;
      currency?: string;
      cartId?: string;
      sessionId?: string;
    };

    if (!body.eventName || !ALLOWED_CLIENT_EVENTS.has(body.eventName)) {
      return NextResponse.json({ error: "Invalid event" }, { status: 400 });
    }

    if (!isMysqlConfigured()) {
      return NextResponse.json({ ok: true, persisted: false });
    }

    await ensureTables();
    const pool = getPool();
    await pool.query(
      `INSERT INTO analytics_events
        (event_name, product_id, product_slug, variant_id, value, currency, cart_id, session_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        body.eventName,
        body.productId ?? null,
        body.productSlug ?? null,
        body.variantId ?? null,
        typeof body.value === "number" ? body.value : null,
        body.currency ?? "USD",
        body.cartId ?? null,
        body.sessionId ?? null,
      ]
    );

    return NextResponse.json({ ok: true, persisted: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
