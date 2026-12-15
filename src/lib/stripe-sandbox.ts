import crypto from "crypto";

export const SANDBOX_TEST_PRODUCT = {
  item_id: "sandbox-var-001",
  item_group_id: "sandbox-prod-001",
  item_name: "The Mood Era — Sandbox Test Crewneck",
  item_variant: "Crimson Red, M",
  item_category: "Sandbox Test",
  price: 31.48,
  currency: "GBP",
  imageUrl:
    "/product-images/little-festive-sausage-christmas-crewneck/01-hero.webp",
};

export function getStripeTestSecretKey(): string {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key || !key.startsWith("sk_test_")) {
    throw new Error(
      "Missing or non-test STRIPE_SECRET_KEY (must start with sk_test_)."
    );
  }
  return key;
}

interface StripeSessionResponse {
  id: string;
  url: string | null;
  livemode: boolean;
  payment_status: string;
  status: string;
  payment_intent: string | null;
  amount_total: number | null;
  currency: string | null;
  total_details?: {
    amount_shipping?: number;
    amount_tax?: number;
  };
  metadata?: Record<string, string>;
  line_items?: {
    data: Array<{
      quantity: number | null;
      amount_total: number;
      currency: string;
      price?: {
        unit_amount: number | null;
        product?: string;
      };
      description?: string;
    }>;
  };
}

export async function createSandboxCheckoutSession(params: {
  origin: string;
  quantity: number;
}): Promise<{ id: string; url: string }> {
  const secretKey = getStripeTestSecretKey();
  const qty = Math.min(5, Math.max(1, Math.floor(params.quantity || 1)));

  const form = new URLSearchParams();
  form.set("mode", "payment");
  form.set(
    "success_url",
    `${params.origin}/sandbox/stripe-test?session_id={CHECKOUT_SESSION_ID}`
  );
  form.set(
    "cancel_url",
    `${params.origin}/sandbox/stripe-test?canceled=1`
  );
  form.set("line_items[0][price_data][currency]", "gbp");
  form.set(
    "line_items[0][price_data][unit_amount]",
    String(Math.round(SANDBOX_TEST_PRODUCT.price * 100))
  );
  form.set(
    "line_items[0][price_data][product_data][name]",
    SANDBOX_TEST_PRODUCT.item_name
  );
  form.set(
    "line_items[0][price_data][product_data][description]",
    `Variant: ${SANDBOX_TEST_PRODUCT.item_variant} (Stripe Test Mode Only)`
  );
  form.set("line_items[0][quantity]", String(qty));
  form.set("metadata[sandbox]", "true");
  form.set("metadata[item_id]", SANDBOX_TEST_PRODUCT.item_id);
  form.set("metadata[item_name]", SANDBOX_TEST_PRODUCT.item_name);
  form.set("metadata[item_variant]", SANDBOX_TEST_PRODUCT.item_variant);
  form.set("metadata[item_category]", SANDBOX_TEST_PRODUCT.item_category);

  const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  if (!res.ok) {
    throw new Error(`Stripe API error (${res.status}): ${await res.text()}`);
  }

  const session = (await res.json()) as StripeSessionResponse;
  if (session.livemode) {
    throw new Error("Refusing livemode Stripe session in sandbox.");
  }
  if (!session.url) {
    throw new Error("Stripe session missing checkout URL.");
  }
  return { id: session.id, url: session.url };
}

export async function retrieveSandboxCheckoutSession(sessionId: string) {
  const secretKey = getStripeTestSecretKey();
  const res = await fetch(
    `https://api.stripe.com/v1/checkout/sessions/${encodeURIComponent(
      sessionId
    )}?expand[]=line_items`,
    {
      headers: { Authorization: `Bearer ${secretKey}` },
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error(`Stripe retrieval failed (${res.status})`);
  }

  const session = (await res.json()) as StripeSessionResponse;
  if (session.livemode) {
    throw new Error("Livemode sessions are blocked in sandbox.");
  }

  const currency = (session.currency || "gbp").toUpperCase();
  const value = Number(((session.amount_total ?? 0) / 100).toFixed(2));
  const shipping = Number(
    ((session.total_details?.amount_shipping ?? 0) / 100).toFixed(2)
  );
  const tax = Number(
    ((session.total_details?.amount_tax ?? 0) / 100).toFixed(2)
  );
  const transactionId = session.payment_intent || session.id;

  const items = (session.line_items?.data ?? []).map((li) => ({
    item_id: session.metadata?.item_id || SANDBOX_TEST_PRODUCT.item_id,
    item_name:
      li.description ||
      session.metadata?.item_name ||
      SANDBOX_TEST_PRODUCT.item_name,
    item_variant:
      session.metadata?.item_variant || SANDBOX_TEST_PRODUCT.item_variant,
    item_category:
      session.metadata?.item_category || SANDBOX_TEST_PRODUCT.item_category,
    price: Number(
      ((li.price?.unit_amount ?? Math.round(SANDBOX_TEST_PRODUCT.price * 100)) /
        100).toFixed(2)
    ),
    quantity: li.quantity ?? 1,
  }));

  return {
    sessionId: session.id,
    livemode: session.livemode,
    paymentStatus: session.payment_status,
    status: session.status,
    verifiedPaid:
      session.livemode === false && session.payment_status === "paid",
    ga4Purchase: {
      transaction_id: transactionId,
      value,
      currency,
      tax,
      shipping,
      items,
    },
  };
}

export function verifyStripeWebhookSignature(
  rawBody: string,
  signatureHeader: string | null,
  webhookSecret: string
): boolean {
  if (!signatureHeader || !webhookSecret) return false;
  const parts = signatureHeader.split(",");
  let timestamp = "";
  const signatures: string[] = [];

  for (const part of parts) {
    const [k, v] = part.split("=");
    if (k === "t" && v) timestamp = v;
    if (k === "v1" && v) signatures.push(v);
  }

  if (!timestamp || signatures.length === 0) return false;
  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(Date.now() / 1000 - tsNum) > 300) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(`${timestamp}.${rawBody}`)
    .digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");

  return signatures.some((sig) => {
    const sigBuf = Buffer.from(sig, "utf8");
    return (
      sigBuf.length === expectedBuf.length &&
      crypto.timingSafeEqual(sigBuf, expectedBuf)
    );
  });
}
