import type { Metadata } from "next";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { fetchAllProducts } from "@/lib/catalog-server";
import { buildBreadcrumbJsonLd, buildCollectionJsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Shop All | The Mood Era",
  description:
    "Browse The Mood Era's unisex seasonal apparel, embroidered cord sweatshirts, garment-dyed crewnecks, and holiday tees — designed for everyone and made for gifting.",
  alternates: { canonical: "/shop" },
  openGraph: {
    type: "website",
    title: "Shop All | The Mood Era",
    description:
      "Unisex seasonal apparel, embroidered cord sweatshirts, and garment-dyed crewnecks by The Mood Era.",
    images: [{ url: "/og-image.png", alt: "The Mood Era — Shop All" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shop All | The Mood Era",
    description:
      "Unisex seasonal apparel, embroidered cord sweatshirts, and garment-dyed crewnecks by The Mood Era.",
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
              Shop <span className="italic">All Pieces</span>
            </h1>
            <div className="max-w-md space-y-2">
              <p className="text-[13px] sm:text-[14px] leading-relaxed text-ink-black/75">
                Small-batch printed tees, garment-dyed crewnecks, and embroidered
                corduroy made to order for slow winter days.
              </p>
              <p className="text-[12px] font-sans tracking-[0.02em] text-vintage-cherry">
                Relaxed unisex fits designed for everyone — effortless to wear,
                easy to gift to your favorite person.
              </p>
            </div>
          </div>
        </section>

        <CatalogBrowser products={products} isLive={isLive} />
      </main>

      <Footer />
    </div>
  );
}
