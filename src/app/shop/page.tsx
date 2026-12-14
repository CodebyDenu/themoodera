import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ShopPersonalizationNotice } from "@/components/ShopPersonalizationNotice";
import { ShopTrustBand } from "@/components/ShopTrustBand";
import { fetchAllProducts } from "@/lib/catalog-server";
import { buildBreadcrumbJsonLd, buildCollectionJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Shop Christmas Sweatshirts, Jumpers & Festive Tees | The Mood Era",
  description:
    "Shop unisex Christmas sweatshirts, novelty festive jumpers, embroidered cord crewnecks and holiday tees in GBP. Made to order with UK delivery and clear sizing.",
  alternates: { canonical: "/shop" },
  openGraph: {
    type: "website",
    title: "Shop Christmas Sweatshirts, Jumpers & Festive Tees | The Mood Era",
    description:
      "Unisex Christmas sweatshirts, embroidered cord crewnecks and festive tees in GBP by The Mood Era.",
    images: [{ url: "/og-image.png", alt: "The Mood Era — Shop All" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop Christmas Sweatshirts, Jumpers & Festive Tees | The Mood Era",
    description:
      "Unisex Christmas sweatshirts, embroidered cord crewnecks and festive tees in GBP by The Mood Era.",
    images: ["/og-image.png"],
  },
};

export default async function ShopPage() {
  const { products, isLive } = await fetchAllProducts();

  const shopJsonLd = buildCollectionJsonLd(
    "Shop All Pieces — The Mood Era",
    "Unisex small-batch printed tees, garment-dyed crewnecks, and embroidered corduroy sweatshirts.",
    "/shop",
    products
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop All", path: "/shop" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([shopJsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        {/* Compact Editorial Header — Merchandise First */}
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-12 pb-8">
          <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
            THE MOOD ERA · CATALOG
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.02] tracking-[-0.015em]">
              Shop <span className="italic">Christmas Sweatshirts &amp; Tees</span>
            </h1>
            <div className="max-w-md space-y-2">
              <p className="text-[13px] sm:text-[14px] leading-relaxed text-ink-black/75">
                Small-batch printed fleece sweatshirts, garment-dyed crewnecks,
                and embroidered cord — a softer, breathable alternative to
                heavy knitted Christmas jumpers.
              </p>
              <p className="text-[12px] font-sans tracking-[0.02em] text-vintage-cherry">
                Relaxed unisex fits for men &amp; women — priced in GBP and
                made to order for gifting.{" "}
                <Link
                  href="/christmas-jumpers"
                  className="underline underline-offset-4 text-ink-black/80 hover:text-vintage-cherry"
                >
                  Christmas Jumpers Edit
                </Link>{" "}
                ·{" "}
                <Link
                  href="/funny-christmas-jumpers"
                  className="underline underline-offset-4 text-ink-black/80 hover:text-vintage-cherry"
                >
                  Funny Designs
                </Link>
              </p>
            </div>
          </div>
        </section>

        <ShopPersonalizationNotice />
        <CatalogBrowser products={products} isLive={isLive} />
        <ShopTrustBand />
      </main>

      <Footer />
    </div>
  );
}
