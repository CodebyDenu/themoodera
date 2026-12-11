# The Mood Era — Advanced SEO Plan & Implementation

## 1. Technical SEO Architecture (Implemented)

| Layer | Implementation | File(s) |
| :--- | :--- | :--- |
| **Canonical & Base Domain** | `metadataBase: new URL("https://themoodera.com")` + explicit `alternates.canonical` on every public route | `src/app/layout.tsx`, all public `page.tsx` |
| **Organization & WebSite Schema** | `Organization` (brand, logo, `hello@themoodera.com` contactPoint) + `WebSite` JSON-LD on every page | `src/app/layout.tsx`, `src/lib/seo.ts` |
| **Product Rich Results Schema** | `Product` JSON-LD with `Brand`, `sku`, `category`, `material`, `color`, full `image[]`, and `Offer` / `AggregateOffer` (`lowPrice`, `highPrice`, `offerCount`, `availability`, `NewCondition`) | `src/app/products/[slug]/page.tsx`, `src/lib/seo.ts` |
| **Collection & Shop ItemList Schema** | `CollectionPage` + `ItemList` JSON-LD listing every product URL & position | `src/app/shop/page.tsx`, `src/app/collections/[slug]/page.tsx`, `src/lib/seo.ts` |
| **Breadcrumb Schema** | `BreadcrumbList` JSON-LD across Shop, Collections, Products, and FAQs | `src/lib/seo.ts`, route `page.tsx` files |
| **FAQ Rich Snippets** | `FAQPage` JSON-LD covering all 12 Q&As (unisex sizing, made-to-order, shipping, tracking, care, payments) | `src/app/faq/page.tsx`, `src/lib/seo.ts` |
| **XML Sitemap** | Dynamic `sitemap.xml` with `lastModified`, `changeFrequency`, and `priority` for all static routes, collections, and live Fourthwall products | `src/app/sitemap.ts` |
| **Crawl Control** | `robots.txt` blocks `/admin`, `/api/`, `/cart`, `/account` + `noindex, nofollow` metadata on `/cart` and `/account` | `src/app/robots.ts`, `src/app/cart/page.tsx`, `src/app/account/page.tsx` |
| **Social Sharing** | Open Graph (`og:type`, `og:title`, `og:description`, `og:image`) & Twitter `summary_large_image` cards with `/og-image.png` and product/campaign imagery | `src/app/layout.tsx`, `shop`, `collections/[slug]`, `products/[slug]` |

---

## 2. Keyword & Search Intent Map

1. **Brand & Discovery (`/`, `/our-story`)**
   - *Targets*: `The Mood Era`, `Wear Your Era`, `independent graphic sweatshirt brand`, `unisex editorial streetwear`.
2. **Commercial Category Pages (`/shop`, `/collections/the-christmas-era`, `/collections/the-cozy-edit`)**
   - *Targets*: `unisex Christmas crewneck sweatshirt`, `embroidered corduroy sweatshirt`, `garment-dyed winter crewneck`, `aesthetic holiday gift sweatshirt for couples`.
3. **High-Intent Product Pages (`/products/[slug]`)**
   - *Targets*:
     - `You & Snacks Christmas Crewneck` (couples / snack lover holiday sweatshirt)
     - `Out of Office Christmas Long Sleeve Tee` (playful Santa holiday long sleeve)
     - `Little Evergreen Garment-Dyed Crewneck` (minimalist Scandinavian winter crewneck)
     - `The Cookie Club Embroidered Cord Sweatshirt` (gingerbread embroidered corduroy crewneck)
     - `Santa's Little Troublemakers Christmas Crewneck` (festive dog lover sweatshirt)
     - `Little Festive Sausage Christmas Crewneck` (dachshund Christmas crewneck)
     - `Merry Little Moments Unisex Christmas Tee` (classic holiday unisex tee)
4. **Trust & Informational Intent (`/faq`, `/size-guide`, `/shipping`, `/returns`)**
   - *Targets*: `unisex sweatshirt size guide`, `made to order clothing shipping time`, `Fourthwall order tracking`.

---

## 3. Post-Deploy Search Engine Checklist
1. **Google Search Console**:
   - Verify `https://themoodera.com` (DNS TXT record in Hostinger).
   - Submit `https://themoodera.com/sitemap.xml`.
   - Run **URL Inspection** on `/` and `/products/santas-little-troublemakers-christmas-crewneck` to request indexing.
2. **Rich Results Test**:
   - Validate a product URL and `/faq` at `https://search.google.com/test/rich-results` to confirm `Product`, `BreadcrumbList`, and `FAQPage` schemas parse with zero errors.
3. **Duplicate Indexing Guard**:
   - In Fourthwall Dashboard (`my.fourthwall.com`), keep search engine indexing disabled or canonicalized on `checkout.themoodera.com` storefront pages so Google indexes `https://themoodera.com` as the sole canonical storefront.
