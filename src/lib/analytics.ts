import {
  safeLocalGet,
  safeSessionGet,
  safeSessionRemove,
  safeSessionSet,
} from "@/lib/storage";

/**
 * Client-side analytics dispatcher for Meta Pixel, Google Tag (GA4 + Google Ads),
 * and internal MySQL analytics. Respects UK marketing cookie consent (Consent Mode v2)
 * and preserves attribution parameters for Fourthwall checkout.
 */

export type TrackingEventName =
  | "PageView"
  | "ViewContent"
  | "ViewItemList"
  | "SelectItem"
  | "AddToCart"
  | "RemoveFromCart"
  | "ViewCart"
  | "InitiateCheckout"
  | "Purchase"
  | "Heartbeat";

export interface TrackingContentItem {
  id: string;
  quantity: number;
  item_price?: number;
}

export interface Ga4EcommerceItem {
  item_id: string;
  item_name: string;
  item_variant?: string;
  item_category?: string;
  price?: number;
  quantity?: number;
  index?: number;
}

export interface TrackEventPayload {
  eventName: TrackingEventName;
  productId?: string;
  productSlug?: string;
  variantId?: string;
  contentName?: string;
  variantLabel?: string;
  itemCategory?: string;
  itemListId?: string;
  itemListName?: string;
  unitPrice?: number;
  quantity?: number;
  numItems?: number;
  contents?: TrackingContentItem[];
  gaItems?: Ga4EcommerceItem[];
  value?: number;
  currency?: string;
  cartId?: string;
}

const CONSENT_KEY = "tme_analytics_consent";
const ATTRIBUTION_STORAGE_KEY = "tme_attribution_params";
const LANDING_UTM_KEY = "tme_landing_utms";
const LANDING_URL_KEY = "tme_landing_url";
const AD_CONTEXT_KEY = "tme_ad_context";
const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_content",
  "utm_term",
] as const;
const ATTRIBUTION_KEYS = [
  "fbclid",
  "gclid",
  "gbraid",
  "wbraid",
  ...UTM_KEYS,
] as const;

declare global {
  interface Window {
    fbq?: ((...args: unknown[]) => void) & {
      loaded?: boolean;
      callMethod?: (...args: unknown[]) => void;
    };
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    _tmeMetaPixelId?: string;
    _tmeConsentDefaultSet?: boolean;
    _tmeGoogleTagConfigured?: boolean;
  }
}

export function hasMarketingConsent(): boolean {
  if (typeof window === "undefined") return false;
  return safeLocalGet(CONSENT_KEY) === "granted";
}

/**
 * Preserve non-PII campaign UTM tags & landing URL in memory/sessionStorage on first
 * landing so client-side navigation before clicking Accept doesn't lose Paid Social/Search attribution.
 */
export function captureLandingUtms(): void {
  if (typeof window === "undefined") return;
  try {
    if (!safeSessionGet(LANDING_URL_KEY)) {
      safeSessionSet(LANDING_URL_KEY, window.location.href);
    }
    const searchParams = new URLSearchParams(window.location.search);
    const existingRaw = safeSessionGet(LANDING_UTM_KEY);
    const existing: Record<string, string> = existingRaw
      ? (JSON.parse(existingRaw) as Record<string, string>)
      : {};
    let changed = false;
    for (const key of UTM_KEYS) {
      const val =
        searchParams.get(key) ||
        (key === "utm_term" ? searchParams.get("kw") : null);
      if (val && existing[key] !== val) {
        existing[key] = val;
        changed = true;
      }
    }
    if (changed) {
      safeSessionSet(LANDING_UTM_KEY, JSON.stringify(existing));
    }

    // Classify paid ad click context (gclid/gbraid/wbraid -> google_ads, fbclid -> meta_ads)
    const hasGclid = Boolean(
      searchParams.get("gclid") ||
        searchParams.get("gbraid") ||
        searchParams.get("wbraid")
    );
    const hasFbclid = Boolean(searchParams.get("fbclid"));
    const utmSource = (existing.utm_source || "").toLowerCase();
    const utmMedium = (existing.utm_medium || "").toLowerCase();

    let trafficSource: "google_ads" | "meta_ads" | null = null;
    if (
      hasGclid ||
      utmSource.includes("google") ||
      utmMedium === "cpc" ||
      utmMedium === "ppc" ||
      utmMedium === "paid_search"
    ) {
      trafficSource = "google_ads";
    } else if (
      hasFbclid ||
      utmSource.includes("facebook") ||
      utmSource.includes("instagram") ||
      utmSource.includes("meta") ||
      utmMedium === "paid_social"
    ) {
      trafficSource = "meta_ads";
    }

    if (trafficSource) {
      safeSessionSet(
        AD_CONTEXT_KEY,
        JSON.stringify({
          trafficSource,
          hasGclid,
          utmSource: existing.utm_source,
          utmMedium: existing.utm_medium,
          utmCampaign: existing.utm_campaign,
          utmContent: existing.utm_content,
          utmTerm: existing.utm_term,
        })
      );
    }
  } catch {
    // Ignore malformed JSON
  }
}

/** Record an anonymous ad-click funnel step to first-party MySQL for the funnel explorer. */
export function recordAdFunnelStep(payload: {
  eventName: TrackingEventName;
  pagePath?: string;
  productSlug?: string;
  variantLabel?: string;
  value?: number;
  currency?: string;
}): void {
  if (typeof window === "undefined") return;
  try {
    const raw = safeSessionGet(AD_CONTEXT_KEY);
    if (!raw) return;
    const ctx = JSON.parse(raw) as {
      trafficSource: string;
      hasGclid?: boolean;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
      utmContent?: string;
      utmTerm?: string;
    };
    const deviceType = window.innerWidth < 768 ? "mobile" : "desktop";
    const bodyStr = JSON.stringify({
      sessionId: getSessionId(),
      trafficSource: ctx.trafficSource,
      hasGclid: Boolean(ctx.hasGclid),
      utmSource: ctx.utmSource,
      utmMedium: ctx.utmMedium,
      utmCampaign: ctx.utmCampaign,
      utmContent: ctx.utmContent,
      utmTerm: ctx.utmTerm,
      eventName: payload.eventName,
      pagePath: payload.pagePath ?? window.location.pathname,
      productSlug: payload.productSlug,
      variantLabel: payload.variantLabel,
      value: payload.value,
      currency: payload.currency ?? "GBP",
      deviceType,
    });

    if (
      payload.eventName === "Heartbeat" &&
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([bodyStr], { type: "application/json" });
      if (navigator.sendBeacon("/api/ad-funnel", blob)) return;
    }

    void fetch("/api/ad-funnel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: bodyStr,
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking
  }
}

/** Return the current URL enriched with captured landing UTMs if the user navigated before consenting. */
export function getAttributedPageLocation(): string {
  if (typeof window === "undefined") return "";
  try {
    const url = new URL(window.location.href);
    const utmRaw = safeSessionGet(LANDING_UTM_KEY);
    if (utmRaw) {
      const utms = JSON.parse(utmRaw) as Record<string, string>;
      for (const [k, v] of Object.entries(utms)) {
        if (v && !url.searchParams.has(k)) {
          url.searchParams.set(k, v);
        }
      }
    }
    return url.toString();
  } catch {
    return window.location.href;
  }
}

/** Ensure window.dataLayer and window.gtag exist for Consent Mode v2 and queued events. */
export function ensureGtagStub(): (...args: unknown[]) => void {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  return window.gtag;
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
 * Capture gclid, gbraid, wbraid, fbclid, and UTM parameters from the current URL
 * into sessionStorage when marketing cookie consent has been granted.
 */
export function captureAttributionParams(): void {
  if (typeof window === "undefined" || !hasMarketingConsent()) return;
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const raw = safeSessionGet(ATTRIBUTION_STORAGE_KEY);
    const existing: Record<string, string> = raw
      ? (JSON.parse(raw) as Record<string, string>)
      : {};

    const utmRaw = safeSessionGet(LANDING_UTM_KEY);
    if (utmRaw) {
      const utms = JSON.parse(utmRaw) as Record<string, string>;
      for (const [k, v] of Object.entries(utms)) {
        if (v && !existing[k]) existing[k] = v;
      }
    }

    let changed = Object.keys(existing).length > 0;
    for (const key of ATTRIBUTION_KEYS) {
      const val = searchParams.get(key);
      if (val) {
        existing[key] = val;
        changed = true;
      }
    }

    if (changed) {
      safeSessionSet(ATTRIBUTION_STORAGE_KEY, JSON.stringify(existing));
    }
  } catch {
    // Ignore storage errors
  }
}

/** Clear stored attribution parameters when consent is declined or withdrawn. */
export function clearAttributionParams(): void {
  if (typeof window === "undefined") return;
  safeSessionRemove(ATTRIBUTION_STORAGE_KEY);
}

/**
 * Append consented attribution parameters (gclid, gbraid, wbraid, fbclid, _fbp, _fbc, utm_*)
 * to the Fourthwall hosted checkout redirect URL.
 */
export function appendAttributionToUrl(rawUrl: string): string {
  if (typeof window === "undefined" || !hasMarketingConsent()) {
    return rawUrl;
  }

  try {
    const url = new URL(rawUrl);
    const storedRaw = safeSessionGet(ATTRIBUTION_STORAGE_KEY);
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

const META_PIXEL_EVENTS = new Set<TrackingEventName>([
  "PageView",
  "ViewContent",
  "AddToCart",
]);

const GA4_EVENT_MAP: Record<TrackingEventName, string> = {
  PageView: "page_view",
  ViewContent: "view_item",
  ViewItemList: "view_item_list",
  SelectItem: "select_item",
  AddToCart: "add_to_cart",
  RemoveFromCart: "remove_from_cart",
  ViewCart: "view_cart",
  InitiateCheckout: "begin_checkout",
  Purchase: "purchase",
  Heartbeat: "heartbeat",
};

/**
 * Dispatch an e-commerce tracking event to Meta Pixel (PageView, ViewContent, AddToCart),
 * GA4 / Google Ads via gtag (excluding Purchase, which Fourthwall owns on checkout.themoodera.com),
 * and internal MySQL analytics when consented.
 */
export async function trackEvent(payload: TrackEventPayload): Promise<void> {
  if (typeof window === "undefined") return;

  const currency = payload.currency ?? "GBP";
  const hasConsent = hasMarketingConsent();

  // 0. First-party anonymous paid-click funnel log (tracks Google Ads / Meta clicks through funnel)
  if (payload.eventName !== "Purchase") {
    recordAdFunnelStep({
      eventName: payload.eventName,
      productSlug: payload.productSlug,
      variantLabel: payload.variantLabel,
      value: payload.value,
      currency,
    });
  }

  // 1. Meta Pixel: preserve existing dataset 1213913094629451 without Fourthwall overlap
  if (hasConsent && META_PIXEL_EVENTS.has(payload.eventName)) {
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

  // 2. GA4 & Google Ads (consented; Purchase is handled natively by Fourthwall GA4)
  if (hasConsent && payload.eventName !== "Purchase") {
    const gtag = ensureGtagStub();
    const gaItems: Ga4EcommerceItem[] | undefined = payload.gaItems?.length
      ? payload.gaItems
      : payload.productId || payload.variantId
      ? [
          {
            item_id: payload.variantId || payload.productId || "",
            item_name: payload.contentName || payload.productSlug || "Product",
            item_variant: payload.variantLabel,
            item_category: payload.itemCategory,
            price: payload.unitPrice ?? payload.value,
            quantity: payload.quantity ?? 1,
          },
        ]
      : undefined;

    const gaParams: Record<string, unknown> = { currency };
    if (typeof payload.value === "number") gaParams.value = payload.value;
    if (payload.itemListId) gaParams.item_list_id = payload.itemListId;
    if (payload.itemListName) gaParams.item_list_name = payload.itemListName;
    if (gaItems) gaParams.items = gaItems;
    if (
      safeSessionGet("tme_ga_debug") === "1" ||
      (typeof window !== "undefined" &&
        window.location.pathname.startsWith("/sandbox"))
    ) {
      gaParams.debug_mode = true;
    }

    gtag("event", GA4_EVENT_MAP[payload.eventName], gaParams);
  }

  // 3. First-party analytics log to MySQL (non-blocking, core funnel events)
  if (
    !hasConsent ||
    payload.eventName === "ViewItemList" ||
    payload.eventName === "SelectItem" ||
    payload.eventName === "RemoveFromCart" ||
    payload.eventName === "ViewCart"
  ) {
    return;
  }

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
