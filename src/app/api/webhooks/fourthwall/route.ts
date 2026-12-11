import crypto from "crypto";
import { NextResponse } from "next/server";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";

function verifyFourthwallSignature(
  rawBody: string,
  signatureHeader: string | null,
  secret: string
): boolean {
  if (!signatureHeader) return false;
  const computed = crypto
    .createHmac("sha256", secret)
    .update(rawBody, "utf8")
    .digest("base64");

  const a = Buffer.from(signatureHeader);
  const b = Buffer.from(computed);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const secret = process.env.FOURTHWALL_WEBHOOK_SECRET;
  if (!secret) {
    return NextResponse.json(
      { error: "Webhook secret is not configured." },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-fourthwall-hmac-sha256");

  if (!verifyFourthwallSignature(rawBody, signature, secret)) {
    return NextResponse.json({ error: "Invalid signature." }, { status: 401 });
  }

  if (!isMysqlConfigured()) {
    return NextResponse.json({ ok: true, persisted: false });
  }

  try {
    const event = JSON.parse(rawBody) as {
      type?: string;
      data?: {
        id?: string;
        email?: string;
        username?: string;
        status?: string;
        amounts?: {
          subtotal?: { value?: number; currency?: string };
          total?: { value?: number; currency?: string };
        };
        offers?: Array<{ name?: string; quantity?: number }>;
      };
    };

    const order = event.data;
    if (!order?.id) {
      return NextResponse.json({ ok: true });
    }

    await ensureTables();
    const pool = getPool();

    const subtotal = order.amounts?.subtotal?.value ?? 0;
    const total = order.amounts?.total?.value ?? 0;
    const currency = order.amounts?.total?.currency ?? "USD";
    const status = order.status ?? event.type ?? "PLACED";

    await pool.query(
      `INSERT INTO orders
        (fourthwall_order_id, customer_email, customer_name, subtotal, total, currency, status, items_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
        status = VALUES(status),
        total = VALUES(total),
        items_json = VALUES(items_json)`,
      [
        order.id,
        order.email ?? null,
        order.username ?? null,
        subtotal,
        total,
        currency,
        status,
        JSON.stringify(order.offers ?? []),
      ]
    );

    if (event.type === "ORDER_PLACED") {
      await pool.query(
        `INSERT INTO analytics_events (event_name, value, currency, cart_id)
         VALUES ('Purchase', ?, ?, ?)`,
        [total, currency, order.id]
      );
    }

    return NextResponse.json({ ok: true, persisted: true });
  } catch {
    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 }
    );
  }
}
