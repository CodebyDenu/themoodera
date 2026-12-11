# The Mood Era

Custom headless fashion storefront for **The Mood Era** (`themoodera.com`) — *Wear Your Era.*  
Built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **MySQL**, and **Fourthwall Storefront API v1**.

---

## Features

- **Editorial Storefront (`/`)** — Announcement bar, custom wordmark header, 3-banner hero slider, *What's your Christmas mood?* grid, *The Cozy Edit* showcase, *Better Together* duo selector, *Our Story*, lookbook gallery, and global footer.
- **Shop & Collections (`/shop`, `/collections/[slug]`)** — Responsive product grid (`2` cols mobile, `4` cols desktop) with interactive color swatches, model hover previews, sorting, and live Fourthwall pricing.
- **Product Details (`/products/[slug]`)** — Curated gallery with image zoom, color/size matrix, inches/cm Size Guide modal, expandable details, and MySQL-backed customer reviews.
- **Live Fourthwall Cart & Checkout (`/cart` + Slide-Out Bag)** — Persisted Fourthwall cart (`create`, `add`, `change`, `remove`), multi-currency switching (`USD`, `GBP`, `EUR`, `CAD`, `AUD`), and hosted checkout redirect.
- **Customer Profile (`/account`)** — Optional registration/sign-in, saved shipping details, and order history.
- **Store Admin (`/admin`)** — Protected dashboard for orders, funnel analytics, live catalog, customer messages, announcement bar editor, and custom product image overrides.
- **Supporting Pages & SEO** — `/our-story`, `/contact`, `/faq`, `/shipping`, `/returns`, `/size-guide`, `/track-order`, `/privacy-policy`, `/terms-of-service`, custom 404, `sitemap.xml`, `robots.txt`, `manifest.webmanifest`, JSON-LD, and consent-gated Meta Pixel / GA4.

---

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, Cache Components)
- **Language:** TypeScript
- **Styling & Motion:** Tailwind CSS v4, Framer Motion, self-hosted `Instrument Serif` & `DM Sans` WOFF2 fonts
- **Commerce Backend:** Fourthwall Storefront API v1 + Hosted Checkout
- **Database:** MySQL 8 (`mysql2/promise`)

---

## Local Setup

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env.local` and fill in your credentials:
   ```bash
   cp .env.example .env.local
   ```
   Required variables:
   - `NEXT_PUBLIC_FOURTHWALL_STOREFRONT_TOKEN`
   - `NEXT_PUBLIC_FOURTHWALL_SHOP_DOMAIN`
   - `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE`
   - `ADMIN_SESSION_SECRET`

3. **Initialize MySQL database:**
   Create the database and run `db/schema.sql` (tables are also auto-created on first DB request).

4. **Run development server:**
   ```bash
   npm run dev
   ```

5. **Production build:**
   ```bash
   npm run build
   npm run start
   ```

---

## Asset Folders

- `public/brand-assets/logo/` — Brand wordmark (`themooderalogo.png`)
- `public/slider/` — Homepage hero & lookbook campaign imagery
- `public/product-images/<product-slug>/` — Auto-loaded product studio, lifestyle, and flat-lay photos (sorted alphabetically)

---

## Documentation

Additional launch, conversion, analytics, legal, and deployment notes are located in `docs/`.
