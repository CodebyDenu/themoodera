# The Mood Era — Meta Pixel, GA4 & Google Ads Verification

## 1. Active Tracking Containers & Identifiers
- **Meta Pixel / Dataset**: `1213913094629451` (preserved intact on `themoodera.com`; `InitiateCheckout` and `Purchase` remain owned by Fourthwall's native Pixel + CAPI on `checkout.themoodera.com`).
- **Google Analytics 4 Container**: `GTM-MFXVQQPW` → routes to GA4 Measurement ID **`G-0LVM4ZG1KL`**.
- **Google Ads Container**: `GTM-55W2WFP9` → routes to Google Ads tag **`AW-18631034256`**.
- **Cross-Domain Linker**: Configured for `["themoodera.com", "checkout.themoodera.com"]` with `send_page_view: false` on `gtag('config', 'G-0LVM4ZG1KL', ...)` so App Router client-side navigation fires `page_view` once per route without duplicating initial page views.

## 2. UK Privacy & Google Consent Mode v2
- `src/components/AnalyticsScripts.tsx` initializes `window.dataLayer` and `gtag('consent', 'default', ...)` with `analytics_storage`, `ad_storage`, `ad_user_data`, and `ad_personalization` set to `"denied"` (unless `localStorage.tme_analytics_consent === "granted"`).
- Neither Meta Pixel (`fbevents.js`) nor Google Tag (`GTM-MFXVQQPW`, `GTM-55W2WFP9`) loads before explicit `"granted"` consent in `ConsentBanner.tsx`.
- Updating or withdrawing consent via **Cookie Preferences** in `Footer.tsx` dispatches `gtag('consent', 'update', ...)` and `fbq('consent', 'grant' | 'revoke')` and clears stored attribution parameters when declined.

## 3. Ecommerce Events Implemented

| Event | Platform(s) | Trigger & Location | Notes |
| :--- | :--- | :--- | :--- |
| `page_view` / `PageView` | GA4, Google Ads, Meta | Initial consented load & `usePathname()` transitions (`AnalyticsScripts.tsx`) | Zero duplicate `page_view` via `send_page_view: false` and `lastTrackedPathRef`. |
| `view_item_list` | GA4 | Shop & Collection grids (`CatalogBrowser.tsx`) | Sends `item_list_id`, `item_list_name`, and `items[]`. |
| `select_item` | GA4 | Product card click (`ProductCard.tsx`) | Sends clicked product `item_id`, `item_name`, `item_category`, `price`. |
| `view_item` / `ViewContent` | GA4, Meta | Product detail page (`ProductDetailClient.tsx`) | Variant-aware (`?variant=` supported), queued until `fbq` ready. |
| `add_to_cart` / `AddToCart` | GA4, Meta | Successful bag add (`CartProvider.tsx`) | Includes `item_id`, `item_name`, `item_variant`, `price`, `quantity`, `currency`, `value`. |
| `remove_from_cart` | GA4 | Bag item removal (`CartProvider.tsx`) | Fires GA4 `remove_from_cart` only (no Meta Pixel noise). |
| `view_cart` | GA4 | Bag drawer open (`CartDrawer.tsx`) & `/cart` (`CartPageClient.tsx`) | Fires once per open/mount when bag is non-empty. |
| `begin_checkout` / `InitiateCheckout` | GA4 (storefront) / Meta (Fourthwall) | `CartProvider.proceedToCheckout` | Sends GA4 `begin_checkout` + forwards `gclid`, `gbraid`, `wbraid`, `fbclid`, `_fbp`, `_fbc`, `utm_*` to `checkout.themoodera.com`. |
| `add_shipping_info`, `add_payment_info`, `purchase` | Fourthwall Native GA4 | `checkout.themoodera.com` | Handled by Fourthwall once `G-0LVM4ZG1KL` is entered in Fourthwall Dashboard. |

## 4. Required Manual Dashboard Actions
1. **Fourthwall Dashboard (`my.fourthwall.com`) → Settings → Analytics → Google Analytics 4**: Enter **`G-0LVM4ZG1KL`** and save so Fourthwall fires `add_shipping_info`, `add_payment_info`, and confirmed `purchase` (with `transaction_id`, `shipping`, `tax`, `coupon`, `value`, `currency`).
2. **GA4 (`G-0LVM4ZG1KL`)**: Link **Google Ads (`AW-18631034256`)** under *Admin → Product Links → Google Ads Links*, and import GA4 `purchase` as your **Primary** Google Ads conversion (keep `add_to_cart`, `begin_checkout`, and `view_item` as **Secondary**).
3. **Hostinger**: Set `NEXT_PUBLIC_GA4_MEASUREMENT_ID=G-0LVM4ZG1KL` and redeploy `main`.
