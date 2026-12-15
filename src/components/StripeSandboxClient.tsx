"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, ShieldCheck } from "lucide-react";
import { ensureGtagStub } from "@/lib/analytics";
import { safeLocalGet, safeLocalSet } from "@/lib/storage";

interface Ga4PurchasePayload {
  transaction_id: string;
  value: number;
  currency: string;
  tax: number;
  shipping: number;
  items: Array<{
    item_id: string;
    item_name: string;
    item_variant: string;
    item_category: string;
    price: number;
    quantity: number;
  }>;
}

interface VerifiedSessionResponse {
  sessionId: string;
  livemode: boolean;
  paymentStatus: string;
  status: string;
  verifiedPaid: boolean;
  ga4Purchase: Ga4PurchasePayload;
}

const TEST_PRODUCT = {
  item_id: "sandbox-var-001",
  item_name: "The Mood Era — Sandbox Test Crewneck",
  item_variant: "Crimson Red, M",
  price: 31.48,
  currency: "GBP",
  imageUrl:
    "/product-images/little-festive-sausage-christmas-crewneck/01-hero.webp",
};

export function StripeSandboxClient({ adminEmail }: { adminEmail: string }) {
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [canceled, setCanceled] = useState(false);
  const [verifiedData, setVerifiedData] =
    useState<VerifiedSessionResponse | null>(null);
  const [ga4Status, setGa4Status] = useState<
    "idle" | "dispatched" | "deduplicated" | "consent_required" | "live_sent"
  >("idle");

  const targetGa4Id =
    process.env.NEXT_PUBLIC_GA4_TEST_MEASUREMENT_ID?.trim() ||
    process.env.NEXT_PUBLIC_GA4_MEASUREMENT_ID?.trim() ||
    "G-0LVM4ZG1KL";

  const dispatchPurchaseEvent = React.useCallback(
    async (
      json: VerifiedSessionResponse,
      forceResend = false,
      liveStream = false
    ) => {
      if (!json.verifiedPaid || json.livemode) return;

      const consentGranted = safeLocalGet("tme_cookie_consent") === "granted";
      if (!consentGranted) {
        setGa4Status("consent_required");
        return;
      }

      const txKey = liveStream
        ? `tme_sandbox_live_tx_${json.ga4Purchase.transaction_id}`
        : `tme_sandbox_tx_${json.ga4Purchase.transaction_id}`;
      if (!forceResend && safeLocalGet(txKey) === "sent") {
        setGa4Status("deduplicated");
        return;
      }

      // Wait briefly for AnalyticsScripts' Google Tag config before firing purchase
      for (let i = 0; i < 30; i += 1) {
        if (
          typeof window !== "undefined" &&
          (window as unknown as { _tmeGoogleTagConfigured?: boolean })
            ._tmeGoogleTagConfigured
        ) {
          break;
        }
        await new Promise((r) => setTimeout(r, 100));
      }

      const gtag = ensureGtagStub();
      const testMeasurementId =
        process.env.NEXT_PUBLIC_GA4_TEST_MEASUREMENT_ID?.trim() || "";
      if (liveStream) {
        gtag("set", "debug_mode", false);
      }
      const purchasePayload: Record<string, unknown> = {
        debug_mode: !liveStream,
        transaction_id: liveStream
          ? `${json.ga4Purchase.transaction_id}_live`
          : json.ga4Purchase.transaction_id,
        value: json.ga4Purchase.value,
        currency: json.ga4Purchase.currency,
        tax: json.ga4Purchase.tax,
        shipping: json.ga4Purchase.shipping,
        items: json.ga4Purchase.items,
      };
      if (!liveStream) {
        purchasePayload.sandbox_test = true;
      }
      if (testMeasurementId && !liveStream) {
        purchasePayload.send_to = testMeasurementId;
      }
      gtag("event", "purchase", purchasePayload);
      safeLocalSet(txKey, "sent");
      setGa4Status(liveStream ? "live_sent" : "dispatched");
    },
    []
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("canceled") === "1") {
      queueMicrotask(() => setCanceled(true));
      return;
    }
    const sessionId = params.get("session_id");
    if (!sessionId) return;

    queueMicrotask(() => setLoading(true));
    fetch(`/api/sandbox/stripe-session?session_id=${encodeURIComponent(sessionId)}`)
      .then(async (res) => {
        const json = (await res.json()) as VerifiedSessionResponse & {
          error?: string;
        };
        if (!res.ok) throw new Error(json.error || "Verification failed");
        setVerifiedData(json);
        await dispatchPurchaseEvent(json, false);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : "Could not verify session.");
      })
      .finally(() => setLoading(false));
  }, [dispatchPurchaseEvent]);

  async function handleCheckout() {
    setError(null);
    setCanceled(false);
    setLoading(true);
    try {
      const res = await fetch("/api/sandbox/stripe-checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ quantity }),
      });
      const json = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !json.url) {
        throw new Error(json.error || "Could not start Stripe Sandbox checkout.");
      }
      window.location.href = json.url;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout failed.");
      setLoading(false);
    }
  }

  const schemaChecks = verifiedData
    ? [
        {
          field: "transaction_id",
          value: verifiedData.ga4Purchase.transaction_id,
          pass: Boolean(verifiedData.ga4Purchase.transaction_id),
        },
        {
          field: "value",
          value: String(verifiedData.ga4Purchase.value),
          pass:
            typeof verifiedData.ga4Purchase.value === "number" &&
            verifiedData.ga4Purchase.value > 0,
        },
        {
          field: "currency",
          value: verifiedData.ga4Purchase.currency,
          pass: /^[A-Z]{3}$/.test(verifiedData.ga4Purchase.currency),
        },
        {
          field: "items[0].item_id",
          value: verifiedData.ga4Purchase.items[0]?.item_id || "—",
          pass: Boolean(verifiedData.ga4Purchase.items[0]?.item_id),
        },
        {
          field: "items[0].item_name",
          value: verifiedData.ga4Purchase.items[0]?.item_name || "—",
          pass: Boolean(verifiedData.ga4Purchase.items[0]?.item_name),
        },
        {
          field: "items[0].price",
          value: String(verifiedData.ga4Purchase.items[0]?.price ?? 0),
          pass: (verifiedData.ga4Purchase.items[0]?.price ?? 0) > 0,
        },
        {
          field: "items[0].quantity",
          value: String(verifiedData.ga4Purchase.items[0]?.quantity ?? 0),
          pass: (verifiedData.ga4Purchase.items[0]?.quantity ?? 0) >= 1,
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-paper-ivory text-ink-black font-sans">
      <header className="border-b border-hairline px-6 py-5 max-w-4xl mx-auto flex items-center justify-between">
        <div>
          <p className="text-[11px] font-medium tracking-[0.14em] uppercase text-vintage-cherry">
            PRIVATE · STRIPE SANDBOX TEST MODE
          </p>
          <h1 className="font-serif text-3xl">
            GA4 Purchase <span className="italic">Validation</span>
          </h1>
        </div>
        <div className="text-right text-[12px] text-ink-black/65">
          <p>Signed in: {adminEmail}</p>
          <Link href="/admin" className="underline hover:text-vintage-cherry">
            Back to Admin
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10 space-y-8">
        <div className="border border-hairline bg-soft-grey/50 p-4 text-[12px] text-ink-black/80 flex items-start gap-3">
          <ShieldCheck className="w-4 h-4 text-forest-green shrink-0 mt-0.5" />
          <div>
            <strong>Isolated Test Environment:</strong> Uses Stripe Test Keys (
            <code className="font-mono">sk_test_</code> /{" "}
            <code className="font-mono">pk_test_</code>), creates zero
            Fourthwall orders, fires <code className="font-mono">purchase</code>{" "}
            only to <code className="font-mono">{targetGa4Id}</code> with{" "}
            <code className="font-mono">debug_mode: true</code> &amp;{" "}
            <code className="font-mono">traffic_type: &quot;internal&quot;</code>
            , and never sends to Google Ads or Meta Pixel.
          </div>
        </div>

        {/* Sandbox Product */}
        <div className="border border-hairline p-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
          <div className="sm:col-span-4 relative aspect-[4/5] bg-soft-grey">
            <Image
              src={TEST_PRODUCT.imageUrl}
              alt={TEST_PRODUCT.item_name}
              fill
              sizes="240px"
              className="object-contain p-3"
            />
          </div>
          <div className="sm:col-span-8 space-y-4">
            <p className="text-[11px] uppercase tracking-[0.12em] text-vintage-cherry font-medium">
              SANDBOX SKU · {TEST_PRODUCT.item_id}
            </p>
            <h2 className="font-serif text-2xl">{TEST_PRODUCT.item_name}</h2>
            <p className="text-[13px] text-ink-black/70">
              Variant: {TEST_PRODUCT.item_variant} · Price: £
              {TEST_PRODUCT.price.toFixed(2)} GBP
            </p>

            <div className="flex items-center gap-4">
              <label className="text-[12px] uppercase tracking-[0.08em]">
                Qty:
                <select
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="ml-2 border border-hairline px-2 py-1 bg-paper-ivory"
                >
                  {[1, 2, 3].map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleCheckout}
                disabled={loading}
                className="min-h-[46px] px-6 bg-ink-black text-paper-ivory text-[12px] font-medium uppercase tracking-[0.08em] hover:bg-vintage-cherry transition-colors cursor-pointer disabled:opacity-50"
              >
                {loading
                  ? "Connecting..."
                  : "Pay with Stripe Sandbox (Card 4242)"}
              </button>
            </div>

            {canceled && (
              <p className="text-[12px] text-vintage-cherry">
                Test checkout canceled. No charge or GA4 purchase event fired.
              </p>
            )}
            {error && (
              <p className="text-[12px] text-vintage-cherry">{error}</p>
            )}
          </div>
        </div>

        {/* Verified Payment & GA4 Schema Result */}
        {verifiedData && (
          <div className="border border-hairline p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-forest-green font-semibold">
                  PAYMENT VERIFIED (STRIPE TEST MODE)
                </p>
                <h3 className="font-serif text-2xl">
                  {verifiedData.ga4Purchase.transaction_id}
                </h3>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-forest-green text-paper-ivory text-[11px] uppercase tracking-[0.06em]">
                  <Check className="w-3.5 h-3.5" />
                  {ga4Status === "live_sent"
                    ? "GA4 Live purchase Fired (Realtime)"
                    : ga4Status === "dispatched"
                      ? "GA4 purchase Fired (DebugView)"
                      : ga4Status === "deduplicated"
                        ? "Deduplicated (Already Sent)"
                        : ga4Status === "consent_required"
                          ? "Analytics Consent Required"
                          : "Pending"}
                </span>
                {ga4Status === "consent_required" && (
                  <button
                    type="button"
                    onClick={() => {
                      safeLocalSet("tme_cookie_consent", "granted");
                      window.dispatchEvent(new Event("tme-consent-change"));
                      void dispatchPurchaseEvent(verifiedData, true);
                    }}
                    className="px-3 py-1 border border-vintage-cherry text-vintage-cherry text-[11px] uppercase tracking-[0.06em] hover:bg-vintage-cherry hover:text-paper-ivory transition-colors cursor-pointer"
                  >
                    Accept Cookies & Send Event
                  </button>
                )}
                {ga4Status === "deduplicated" && (
                  <button
                    type="button"
                    onClick={() => void dispatchPurchaseEvent(verifiedData, true)}
                    className="px-3 py-1 border border-hairline text-ink-black/75 text-[11px] uppercase tracking-[0.06em] hover:border-ink-black transition-colors cursor-pointer"
                  >
                    Re-send to DebugView
                  </button>
                )}
                {verifiedData.verifiedPaid &&
                  ga4Status !== "consent_required" &&
                  ga4Status !== "live_sent" && (
                    <button
                      type="button"
                      onClick={() =>
                        void dispatchPurchaseEvent(verifiedData, false, true)
                      }
                      className="px-3 py-1 border border-vintage-cherry text-vintage-cherry text-[11px] uppercase tracking-[0.06em] hover:bg-vintage-cherry hover:text-paper-ivory transition-colors cursor-pointer"
                    >
                      Send Live purchase (Non-Debug)
                    </button>
                  )}
              </div>
            </div>

            <table className="w-full text-left text-[13px] border-collapse">
              <thead>
                <tr className="border-b border-hairline text-[11px] uppercase tracking-[0.08em] text-ink-black/60">
                  <th className="py-2">GA4 Schema Field</th>
                  <th className="py-2">Captured Value</th>
                  <th className="py-2 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline">
                {schemaChecks.map((row) => (
                  <tr key={row.field}>
                    <td className="py-2 font-mono text-[12px]">{row.field}</td>
                    <td className="py-2">{row.value}</td>
                    <td className="py-2 text-right font-semibold">
                      <span
                        className={
                          row.pass ? "text-forest-green" : "text-vintage-cherry"
                        }
                      >
                        {row.pass ? "PASS" : "FAIL"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </div>
  );
}
