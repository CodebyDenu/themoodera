import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { ShopPersonalizationNotice } from "@/components/ShopPersonalizationNotice";
import { ShopTrustBand } from "@/components/ShopTrustBand";
import { fetchAllProducts } from "@/lib/catalog-server";
import { buildBreadcrumbJsonLd, buildCollectionJsonLd } from "@/lib/seo";

const FUNNY_SLUGS = new Set([
  "pigs-in-blankets-ugly-christmas-sweatshirt",
  "dont-worry-pigs-in-blankets-novelty-christmas-sweatshirt",
  "christmas-chaos-club-novelty-christmas-sweatshirt",
  "little-festive-sausage-christmas-crewneck",
  "you-snacks-christmas-crewneck-sweatshirt",
  "out-of-office-christmas-long-sleeve-tee",
  "santas-little-troublemakers-christmas-crewneck",
]);

export const metadata: Metadata = {
  title: "Funny Christmas Jumpers & Novelty Sweatshirts UK | The Mood Era",
  description:
    "Playful unisex Christmas sweatshirts featuring dachshunds, festive dogs, cheeky geese and Out of Office Santa graphics. Printed fleece in GBP for men, women and gifting.",
  alternates: { canonical: "/funny-christmas-jumpers" },
  openGraph: {
    type: "website",
    title: "Funny Christmas Jumpers & Novelty Sweatshirts UK | The Mood Era",
    description:
      "Playful unisex Christmas sweatshirts and novelty festive tees in GBP.",
    images: [
      {
        url: "/og-image.png",
        alt: "The Mood Era — Funny Christmas Jumpers & Sweatshirts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Funny Christmas Jumpers & Novelty Sweatshirts UK | The Mood Era",
    description:
      "Playful unisex Christmas sweatshirts and novelty festive tees in GBP.",
    images: ["/og-image.png"],
  },
};

export default async function FunnyChristmasJumpersPage() {
  const { products, isLive } = await fetchAllProducts();
  const filtered = products.filter((p) => FUNNY_SLUGS.has(p.slug));
  const displayProducts = filtered.length > 0 ? filtered : products;

  const jsonLd = buildCollectionJsonLd(
    "Funny Christmas Jumpers & Novelty Sweatshirts — The Mood Era",
    "Playful unisex printed fleece Christmas sweatshirts and long sleeve tees for men, women and couples.",
    "/funny-christmas-jumpers",
    displayProducts
  );
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Shop All", path: "/shop" },
    { name: "Funny Christmas Jumpers", path: "/funny-christmas-jumpers" },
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
            THE MOOD ERA · PLAYFUL FESTIVE EDIT
          </p>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <h1 className="font-serif text-4xl sm:text-5xl leading-[1.02] tracking-[-0.015em]">
              Funny Christmas <span className="italic">Jumpers &amp; Tees</span>
            </h1>
            <div className="max-w-md space-y-2">
              <p className="text-[13px] sm:text-[14px] leading-relaxed text-ink-black/75">
                Cheeky dachshunds, snack-loving geese, festive pups, and Out of
                Office Santa — printed on soft unisex fleece sweatshirts and
                cotton tees instead of scratchy novelty knits.
              </p>
              <p className="text-[12px] font-sans text-ink-black/70">
                Unisex fits (S–5XL) ·{" "}
                <Link
                  href="/christmas-jumpers"
                  className="text-vintage-cherry underline underline-offset-4 hover:text-ink-black"
                >
                  View all Christmas sweatshirts
                </Link>
              </p>
            </div>
          </div>
        </section>

        <ShopPersonalizationNotice />
        <CatalogBrowser products={displayProducts} isLive={isLive} />
        <ShopTrustBand />
      </main>

      <Footer />
    </div>
  );
}
