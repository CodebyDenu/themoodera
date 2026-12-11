/**
 * Client-side analytics dispatcher for Meta Pixel, GA4, and internal MySQL analytics.
 * Respects UK marketing cookie consent and preserves attribution parameters for Fourthwall checkout.
 */

export type TrackingEventName =
  | "PageView"
  | "ViewContent"
  | "AddToCart"
  | "InitiateCheckout"
  | "Purchase";

export interface TrackingContentItem {
  id: string;
  quantity: number;
  item_price?: number;
}

export interface TrackEventPayload {
  eventName: TrackingEventName;
  productId?: string;
  productSlug?: string;
  variantId?: string;
  contentName?: string;
  quantity?: number;
  numItems?: number;
  contents?: TrackingContentItem[];
  value?: number;
  currency?: string;
  cartId?: string;
}

const CONSENT_KEY = "tme_analytics_consent";
const ATTRIBUTION_STORAGE_KEY = "tme_attribution_params";
const ATTRIBUTION_KEYS = [
  "fbclid",
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      loaded?: boolean;
      callMethod?: (...args: unknown[]) => void;
    };
    gtag?: (...args: unknown[]) => void;
    _tmeMetaPixelId?: string;
  }
}

export function hasMarketingConsent(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(CONSENT_KEY) === "granted";
  } catch {
    return false;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const prefix = `${name}=`;
  const parts = document.cookie.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    if (trimmed.startsWith(prefix)) {
      return decodeURIComponent(trimmed.slice(prefix.length));
    }
  }
  return null;
}

/**
 * Capture fbclid and UTM parameters from the current URL into sessionStorage
 * when marketing cookie consent has been granted.
 */
export function captureAttributionParams(): void {
  if (typeof window === "undefined" || !hasMarketingConsent()) return;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    let existing: Record<string, string> = {};
    const raw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (raw) {
      existing = JSON.parse(raw) as Record<string, string>;
    }

    let changed = false;
    for (const key of ATTRIBUTION_KEYS) {
      const val = searchParams.get(key);
      if (val) {
        existing[key] = val;
        changed = true;
      }
    }

    if (changed) {
      sessionStorage.setItem(ATTRIBUTION_STORAGE_KEY, JSON.stringify(existing));
    }
  } catch {
    // Ignore storage errors
  }
}

/** Clear stored attribution parameters when consent is declined or withdrawn. */
export function clearAttributionParams(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(ATTRIBUTION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Append consented attribution parameters (fbclid, _fbp, _fbc, utm_*)
 * to the Fourthwall hosted checkout redirect URL.
 */
export function appendAttributionToUrl(rawUrl: string): string {
  if (typeof window === "undefined" || !hasMarketingConsent()) {
    return rawUrl;
  }

  try {
    const url = new URL(rawUrl);
    const storedRaw = sessionStorage.getItem(ATTRIBUTION_STORAGE_KEY);
    if (storedRaw) {
      const stored = JSON.parse(storedRaw) as Record<string, string>;
      for (const [key, val] of Object.entries(stored)) {
        if (val && !url.searchParams.has(key)) {
          url.searchParams.set(key, val);
        }
      }
    }

    const fbp = readCookie("_fbp");
    if (fbp && !url.searchParams.has("_fbp")) {
      url.searchParams.set("_fbp", fbp);
    }

    const fbc = readCookie("_fbc");
    if (fbc && !url.searchParams.has("_fbc")) {
      url.searchParams.set("_fbc", fbc);
    }

    return url.toString();
  } catch {
    return rawUrl;
  }
}

function getSessionId(): string {
  if (typeof window === "undefined") return "server";
  const key = "tme_session_id";
  try {
    let id = sessionStorage.getItem(key);
    if (!id) {
      id = `sess_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
      sessionStorage.setItem(key, id);
    }
    return id;
  } catch {
    return "anon";
  }
}

const pendingMetaEvents: Array<{
  eventName: TrackingEventName;
  params: Record<string, unknown>;
}> = [];

/** Flush any Meta Pixel events queued while fbevents.js was initializing. */
export function flushPendingMetaEvents(): void {
  if (
    typeof window === "undefined" ||
    !hasMarketingConsent() ||
    typeof window.fbq !== "function"
  ) {
    return;
  }
  while (pendingMetaEvents.length > 0) {
    const next = pendingMetaEvents.shift();
    if (next) {
      window.fbq("track", next.eventName, next.params);
    }
  }
}

/**
 * Dispatch an e-commerce tracking event to Meta Pixel (excluding InitiateCheckout
 * and Purchase, which Fourthwall's native Pixel + CAPI handle on checkout.themoodera.com),
 * GA4, and internal analytics when consented.
 */
export async function trackEvent(payload: TrackEventPayload): Promise<void> {
  if (typeof window === "undefined") return;

  const currency = payload.currency ?? "GBP";
  const hasConsent = hasMarketingConsent();

  // Meta Pixel: only fire when consented, and avoid duplicating Fourthwall-owned
  // InitiateCheckout and Purchase events on checkout.themoodera.com
  if (
    hasConsent &&
    payload.eventName !== "Purchase" &&
    payload.eventName !== "InitiateCheckout"
  ) {
    const contentIds = payload.contents?.length
      ? payload.contents.map((c) => c.id)
      : payload.variantId
      ? [payload.variantId]
      : payload.productId
      ? [payload.productId]
      : undefined;

    const metaParams: Record<string, unknown> = {
      content_type: "product",
      currency,
    };
    if (contentIds) metaParams.content_ids = contentIds;
    if (payload.contentName) metaParams.content_name = payload.contentName;
    if (payload.contents?.length) metaParams.contents = payload.contents;
    if (typeof payload.numItems === "number") {
      metaParams.num_items = payload.numItems;
    } else if (typeof payload.quantity === "number") {
      metaParams.num_items = payload.quantity;
    }
    if (typeof payload.value === "number") metaParams.value = payload.value;

    if (typeof window.fbq === "function") {
      window.fbq("track", payload.eventName, metaParams);
    } else {
      pendingMetaEvents.push({ eventName: payload.eventName, params: metaParams });
    }
  }

  // GA4 (when configured & consented)
  if (hasConsent && typeof window.gtag === "function") {
    const gaMap: Record<TrackingEventName, string> = {
      PageView: "page_view",
      ViewContent: "view_item",
      AddToCart: "add_to_cart",
      InitiateCheckout: "begin_checkout",
      Purchase: "purchase",
    };
    window.gtag("event", gaMap[payload.eventName], {
      currency,
      value: payload.value,
      items: payload.productId
        ? [
            {
              item_id: payload.productId,
              item_variant: payload.variantId,
              item_name: payload.contentName,
              quantity: payload.quantity ?? 1,
              price: payload.value,
            },
          ]
        : undefined,
    });
  }

  // First-party analytics log to MySQL (non-blocking)
  if (!hasConsent) return;
  try {
    await fetch("/api/analytics", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        eventName: payload.eventName,
        productId: payload.productId,
        productSlug: payload.productSlug,
        variantId: payload.variantId,
        value: payload.value,
        currency,
        cartId: payload.cartId,
        sessionId: getSessionId(),
        path: window.location.pathname,
      }),
      keepalive: true,
    });
  } catch {
    // Non-blocking
  }
}
