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
  title: "Christmas Jumpers & Festive Sweatshirts UK | The Mood Era",
  description:
    "Shop unisex Christmas sweatshirts, embroidered cord crewnecks and festive tees in GBP. A cosy, breathable fleece alternative to knitted Christmas jumpers, made to order for UK delivery.",
  alternates: { canonical: "/christmas-jumpers" },
  openGraph: {
    type: "website",
    title: "Christmas Jumpers & Festive Sweatshirts UK | The Mood Era",
    description:
      "Unisex Christmas sweatshirts, embroidered cord crewnecks and festive tees in GBP.",
    images: [
      { url: "/og-image.png", alt: "The Mood Era — Christmas Jumpers & Sweatshirts" },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Christmas Jumpers & Festive Sweatshirts UK | The Mood Era",
    description:
      "Unisex Christmas sweatshirts, embroidered cord crewnecks and festive tees in GBP.",
    images: ["/og-image.png"],
  },
};

export default async function ChristmasJumpersPage() {
  const { products, isLive } = await fetchAllProducts();

  const jsonLd = buildCollectionJsonLd(
    "Christmas Jumpers & Festive Sweatshirts — The Mood Era",
    "Unisex printed fleece Christmas sweatshirts, embroidered cord crewnecks, and festive tees priced in GBP.",
    "/christmas-jumpers",
    products
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop All", path: "/shop" },
    { name: "Christmas Jumpers & Sweatshirts", path: "/christmas-jumpers" },
  ]);

  return (
    <div className="min-h-screen flex flex-col bg-paper-ivory text-ink-black">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([jsonLd, breadcrumbJsonLd]),
        }}
      />
      <Navbar />

      <main className="flex-1">
        <section className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 pt-10 sm:pt-12 pb-8">
          <p className="text-[11px] font-sans font-medium tracking-[0.14em] uppercase text-vintage-cherry mb-2">
            THE MOOD ERA · UK HOLIDAY EDIT
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.02] tracking-[-0.015em]">
              Christmas <span className="italic">Jumpers &amp; Sweatshirts</span>
            </h1>
            <div className="max-w-md space-y-2">
              <p className="text-[13px] sm:text-[14px] leading-relaxed text-ink-black/75">
                Relaxed unisex Christmas sweatshirts, garment-dyed crewnecks,
                and embroidered cotton cord — a soft, breathable alternative to
                heavy knitted jumpers.
              </p>
              <p className="text-[12px] font-sans text-ink-black/70">
                Priced in GBP · Made to order ·{" "}
                <Link
                  href="/funny-christmas-jumpers"
                  className="text-vintage-cherry underline underline-offset-4 hover:text-ink-black"
                >
                  Browse funny &amp; novelty designs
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
