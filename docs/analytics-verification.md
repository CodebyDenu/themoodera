# The Mood Era — Meta Pixel & Analytics Verification

## 1. Root Causes Identified & Fixed
1. **Literal `"null"` Environment Variables in Production Build**: On Hostinger, `NEXT_PUBLIC_META_PIXEL_ID` and `NEXT_PUBLIC_GA4_MEASUREMENT_ID` were compiled into the client bundle as the literal string `"null"`, causing `fbq('init', 'null')` instead of `1213913094629451` and a broken `gtag/js?id=null` request. Fixed in `src/components/AnalyticsScripts.tsx` via `normalizeEnvId()` with fallback `1213913094629451`.
2. **`ViewContent` Race Condition on Direct Product Page Visits**: `ProductDetailClient` previously fired `ViewContent` synchronously on mount before `<Script strategy="afterInteractive">` initialized `window.fbq`, and did not re-trigger if consent was granted after landing. Fixed via `pendingMetaEvents` + `tme-pixel-ready` flushing in `src/lib/analytics.ts` and `tme-consent-change` handling in `src/components/ProductDetailClient.tsx`.
3. **Fourthwall Event Overlap Prevention**: Fourthwall's native Pixel + Conversions API on `checkout.themoodera.com` (`platform/settings.json` confirmed `pixelId: "1213913094629451"` for both `facebook` and `facebook_capi`) already reports `InitiateCheckout` and `Purchase`. `trackEvent()` now excludes `InitiateCheckout` and `Purchase` from browser `window.fbq` on `themoodera.com` so Fourthwall owns checkout and purchase events without duplication.

## 2. Base Pixel Configuration
- **Pixel ID**: `1213913094629451`
- **Single Initialization**: `AnalyticsScripts.tsx` checks `window._tmeMetaPixelId` and `if (f.fbq) return;` so `fbevents.js` and `fbq('init', '1213913094629451')` execute only once per session.
- **Consent Gate (UK Marketing Cookies)**:
  - `ConsentBanner.tsx` stores `"granted"` or `"denied"` under `localStorage` key `tme_analytics_consent`.
  - No Meta Pixel script is loaded or fired before `"granted"` consent.
  - Users can withdraw or change consent at any time via **Cookie Preferences** in `Footer.tsx`, which reopens the consent banner and calls `fbq('consent', 'revoke')` + `clearAttributionParams()` when declined.

## 3. Implemented Meta Standard Events

| Event | Owner | Trigger | Payload / Safeguards |
| :--- | :--- | :--- | :--- |
| `PageView` | Custom storefront (`themoodera.com`) + Fourthwall (`checkout.themoodera.com`) | Initial consented load & client-side `usePathname()` transitions | Fires once on init and once per distinct path via `lastTrackedPathRef`. |
| `ViewContent` | Custom storefront (`themoodera.com`) | `/products/[slug]` after consent (queued until `fbq` ready) | `content_ids` (first variant ID or product ID), `content_type: "product"`, `content_name`, `value`, `currency`; guarded per `product.id`. |
| `AddToCart` | Custom storefront (`themoodera.com`) | Successful bag addition (`CartProvider.addItem`) | `content_ids`, `content_type: "product"`, `content_name`, `contents` (`id`, `quantity`, `item_price`), `num_items`, `value`, `currency`. |
| `InitiateCheckout` | Fourthwall (`checkout.themoodera.com`) | Hosted checkout session start | Reported by Fourthwall Pixel + CAPI; suppressed on custom storefront `fbq` to avoid duplicate `InitiateCheckout` events. |
| `Purchase` | Fourthwall (`checkout.themoodera.com`) | Confirmed order completion | Reported by Fourthwall Pixel + CAPI; suppressed on custom storefront `fbq`. |

## 4. Fourthwall Attribution Handoff
- `captureAttributionParams()` in `src/lib/analytics.ts` captures `fbclid` and `utm_*` into `sessionStorage` (`tme_attribution_params`) only when marketing consent is granted.
- `appendAttributionToUrl()` appends stored `fbclid`, `utm_*`, plus `_fbp` and `_fbc` cookies onto the `checkout.themoodera.com` checkout redirect URL.
