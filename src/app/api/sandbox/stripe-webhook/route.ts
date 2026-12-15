import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { ensureTables, getPool, isMysqlConfigured } from "@/lib/db";
import { verifyStripeWebhookSignature } from "@/lib/stripe-sandbox";

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!secret) {
    return NextResponse.json(
      { error: "STRIPE_WEBHOOK_SECRET not configured" },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const sig = req.headers.get("stripe-signature");
  if (!verifyStripeWebhookSignature(rawBody, sig, secret)) {
    return NextResponse.json(
      { error: "Invalid Stripe signature" },
      { status: 400 }
    );
  }

  try {
    const event = JSON.parse(rawBody) as {
      id: string;
      type: string;
      livemode: boolean;
      data?: {
        object?: {
          id: string;
          payment_status?: string;
          payment_intent?: string | null;
          amount_total?: number;
          currency?: string;
          metadata?: Record<string, string>;
        };
      };
    };

    if (event.livemode) {
      return NextResponse.json(
        { error: "Livemode webhooks rejected by sandbox endpoint" },
        { status: 400 }
      );
    }

    if (
      event.type === "checkout.session.completed" &&
      event.data?.object?.payment_status === "paid"
    ) {
      const obj = event.data.object;
      const txId = obj.payment_intent || obj.id;
      const value = Number(((obj.amount_total ?? 0) / 100).toFixed(2));
      const currency = (obj.currency || "gbp").toUpperCase();

      if (isMysqlConfigured()) {
        await ensureTables();
        const pool = getPool();
        const [existing] = await pool.query<RowDataPacket[]>(
          "SELECT id FROM analytics_events WHERE event_name = 'SandboxPurchase' AND cart_id = ? LIMIT 1",
          [txId]
        );
        if (existing.length === 0) {
          await pool.query(
            `INSERT INTO analytics_events
              (event_name, product_id, product_slug, variant_id, value, currency, cart_id, session_id)
             VALUES ('SandboxPurchase', ?, 'sandbox-test', ?, ?, ?, ?, 'stripe-webhook')`,
            [
              obj.metadata?.item_id || "sandbox-var-001",
              obj.metadata?.item_variant || "Crimson Red, M",
              value,
              currency,
              txId,
            ]
          );
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload" }, { status: 400 });
  }
}
